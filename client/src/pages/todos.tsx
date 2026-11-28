import { CircleCheckBig, SquareCheckBig } from "lucide-react"
import { useSearchParams } from "react-router-dom"
import type { UseQueryResult } from "@tanstack/react-query"
import type { Todo, TodoStatus } from "@cortex/shared"
import { EmptyState } from "@/components/common/empty-state"
import { ErrorState } from "@/components/common/error-state"
import { PageHeader } from "@/components/common/page-header"
import { SkeletonList } from "@/components/common/skeleton-list"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useShortcutScope } from "@/features/shortcuts/shortcut-context"
import { ShortcutKbd } from "@/features/shortcuts/shortcut-kbd"
import { useTodos } from "@/features/todos/hooks/use-todos"
import { TodoInput } from "@/features/todos/todo-input"
import { TodoList } from "@/features/todos/todo-list"
import { errorMessage } from "@/lib/api"

type Tab = Extract<TodoStatus, "active" | "done">

export function TodosPage() {
  useShortcutScope("todos")
  const [params, setParams] = useSearchParams()
  const tab: Tab = params.get("tab") === "done" ? "done" : "active"
  const active = useTodos("active")
  const done = useTodos("done")

  function setTab(next: Tab) {
    setParams(next === "active" ? {} : { tab: next })
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Todos"
        description="Small things to get done — linked to problems when it helps."
      />
      <TodoInput onAdded={() => tab === "done" && setTab("active")} />

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v === "done" ? "done" : "active")}
        className="mt-6"
      >
        <div className="flex items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="active" className="gap-1.5 px-3">
              Active
              <Count value={active.data?.length} />
            </TabsTrigger>
            <TabsTrigger value="done" className="gap-1.5 px-3">
              Done
              <Count value={done.data?.length} />
            </TabsTrigger>
          </TabsList>
          <p className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex">
            <span className="inline-flex items-center gap-1">
              <ShortcutKbd id="todos.down" /> <ShortcutKbd id="todos.up" /> select
            </span>
            <span className="inline-flex items-center gap-1">
              <ShortcutKbd id="todos.toggle" /> done
            </span>
            <span className="inline-flex items-center gap-1">
              <ShortcutKbd id="todos.edit" /> edit
            </span>
            <span className="inline-flex items-center gap-1">
              <ShortcutKbd id="todos.link-problem" /> link
            </span>
          </p>
        </div>
        <TabsContent value="active" className="mt-1">
          <TodoPanel status="active" list={active} />
        </TabsContent>
        <TabsContent value="done" className="mt-1">
          <TodoPanel status="done" list={done} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Count({ value }: { value: number | undefined }) {
  if (value === undefined) return null
  return <span className="text-xs text-muted-foreground tabular-nums">{value}</span>
}

function TodoPanel({ status, list }: { status: Tab; list: UseQueryResult<Todo[]> }) {
  if (list.isPending) return <SkeletonList rows={5} />
  if (list.isError) {
    return (
      <ErrorState
        title="Couldn't load todos"
        message={errorMessage(list.error)}
        onRetry={() => void list.refetch()}
      />
    )
  }
  if (list.data.length > 0) {
    return <TodoList todos={list.data} sortable={status === "active"} />
  }
  return status === "active" ? (
    <EmptyState
      icon={SquareCheckBig}
      title="Nothing on your plate"
      description={
        <>
          Type above and press Enter — or <ShortcutKbd id="global.focus-search" /> to jump there.
        </>
      }
    />
  ) : (
    <EmptyState
      icon={CircleCheckBig}
      title="Nothing done yet"
      description="Ticked-off todos land here, newest first."
    />
  )
}
