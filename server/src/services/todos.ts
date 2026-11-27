import type {
  Todo,
  TodoCreateData,
  TodoListQuery,
  TodoMoveInput,
  TodoPatchData,
} from "@cortex/shared"
import { and, asc, desc, eq, getTableColumns, min, ne, sql, type SQL } from "drizzle-orm"
import type { Db, DbExecutor } from "../db/client"
import { problems, todos } from "../db/schema"
import { badRequest, conflict, found, notFound } from "../lib/errors"
import { type Neighbors, placeBetween, positionBetween } from "../lib/positions"

const selection = {
  ...getTableColumns(todos),
  problemTitle: problems.title,
  problemPlatform: problems.platform,
}

function selectTodos(db: DbExecutor, where: SQL | undefined, orderBy: SQL[]): Todo[] {
  return db
    .select(selection)
    .from(todos)
    .leftJoin(problems, eq(problems.id, todos.problemId))
    .where(where)
    .orderBy(...orderBy)
    .all()
    .map(({ problemTitle, problemPlatform, ...row }) => ({
      ...row,
      problem:
        row.problemId !== null && problemTitle !== null && problemPlatform !== null
          ? { id: row.problemId, title: problemTitle, platform: problemPlatform }
          : null,
    }))
}

function getTodo(db: DbExecutor, id: number): Todo {
  const [todo] = selectTodos(db, eq(todos.id, id), [])
  return found(todo, `Todo ${id} not found`)
}

/** Active by position; done newest first; `all` = active then done. */
export function listTodos(db: DbExecutor, { status }: TodoListQuery): Todo[] {
  const byPosition = [asc(todos.position), asc(todos.id)]
  const byDoneAt = [desc(todos.doneAt), desc(todos.id)]
  if (status === "active") return selectTodos(db, eq(todos.done, false), byPosition)
  if (status === "done") return selectTodos(db, eq(todos.done, true), byDoneAt)
  return selectTodos(db, undefined, [
    asc(todos.done),
    sql`case when ${todos.done} then ${todos.doneAt} end desc`,
    ...byPosition,
  ])
}

function assertProblem(db: DbExecutor, problemId: number | null): void {
  if (problemId === null) return
  const row = db.select({ id: problems.id }).from(problems).where(eq(problems.id, problemId)).get()
  if (!row) throw badRequest(`Problem ${problemId} doesn't exist`)
}

function topPosition(db: DbExecutor): number {
  const row = db
    .select({ first: min(todos.position) })
    .from(todos)
    .where(eq(todos.done, false))
    .get()
  return positionBetween({ before: null, after: row?.first ?? null })
}

/** New todos go on top of the active list. */
export function createTodo(db: Db, data: TodoCreateData): Todo {
  return db.transaction((tx) => {
    assertProblem(tx, data.problemId)
    const { id } = tx
      .insert(todos)
      .values({ ...data, position: topPosition(tx) })
      .returning({ id: todos.id })
      .get()
    return getTodo(tx, id)
  })
}

export function patchTodo(db: Db, id: number, data: TodoPatchData): Todo {
  return db.transaction((tx) => {
    const current = getTodo(tx, id)
    if (data.problemId !== undefined) assertProblem(tx, data.problemId)
    const doneAt =
      data.done === undefined || data.done === current.done
        ? current.doneAt
        : data.done
          ? new Date().toISOString()
          : null
    tx.update(todos)
      .set({ ...data, doneAt })
      .where(eq(todos.id, id))
      .run()
    return getTodo(tx, id)
  })
}

export function deleteTodo(db: Db, id: number): void {
  const result = db.delete(todos).where(eq(todos.id, id)).run()
  if (result.changes === 0) throw notFound(`Todo ${id} not found`)
}

/** Rewrites active positions as 0, 1, 2, … (keeping order), leaving out the moving todo. */
function renormalizeActive(db: DbExecutor, movingId: number): void {
  const rows = db
    .select({ id: todos.id })
    .from(todos)
    .where(and(eq(todos.done, false), ne(todos.id, movingId)))
    .orderBy(asc(todos.position), asc(todos.id))
    .all()
  rows.forEach(({ id }, position) => {
    db.update(todos).set({ position }).where(eq(todos.id, id)).run()
  })
}

export function moveTodo(db: Db, input: TodoMoveInput): Todo {
  return db.transaction((tx) => {
    const todo = getTodo(tx, input.id)
    if (todo.done) throw conflict("Only active todos can be reordered")

    const neighborPosition = (id: number | null | undefined): number | null => {
      if (id == null) return null
      if (id === input.id) throw badRequest("A todo can't be its own neighbor")
      const row = tx
        .select({ done: todos.done, position: todos.position })
        .from(todos)
        .where(eq(todos.id, id))
        .get()
      if (!row || row.done) throw conflict(`Todo ${id} isn't in the active list any more`)
      return row.position
    }
    const readNeighbors = (): Neighbors => ({
      before: neighborPosition(input.beforeId),
      after: neighborPosition(input.afterId),
    })

    const neighbors = readNeighbors()
    if (
      neighbors.before !== null &&
      neighbors.after !== null &&
      neighbors.before >= neighbors.after
    ) {
      throw conflict("The list changed — beforeId must be directly above afterId")
    }
    const position =
      neighbors.before === null && neighbors.after === null
        ? topPosition(tx)
        : placeBetween(neighbors, () => {
            renormalizeActive(tx, input.id)
            return readNeighbors()
          })

    tx.update(todos).set({ position }).where(eq(todos.id, input.id)).run()
    return getTodo(tx, input.id)
  })
}
