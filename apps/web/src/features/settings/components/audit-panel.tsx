import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatAuditAction, type AuditEntry } from "@/server/audit-query";

function formatTime(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function AuditPanel({ logs }: { logs: AuditEntry[] }) {
  return (
    <div className="rounded-lg border bg-card">
      <div className="border-b px-4 py-3">
        <h3 className="text-sm font-semibold">审计日志</h3>
        <p className="text-xs text-muted-foreground">
          最近 {logs.length} 条 · 记录登录、成员与权限变更，不记录密码
        </p>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-32">时间</TableHead>
              <TableHead>操作</TableHead>
              <TableHead>操作者</TableHead>
              <TableHead>对象</TableHead>
              <TableHead>来源 IP</TableHead>
              <TableHead>结果</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell className="py-10 text-center text-xs text-muted-foreground" colSpan={6}>
                  暂无审计记录
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatTime(log.createdAt)}
                  </TableCell>
                  <TableCell className="text-xs">{formatAuditAction(log.action)}</TableCell>
                  <TableCell className="text-xs">{log.actorName ?? "系统"}</TableCell>
                  <TableCell className="max-w-56 truncate text-xs text-muted-foreground">
                    {log.resourceId ?? log.resourceType}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{log.ip ?? "—"}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.action.includes("failure") || log.action.includes("locked")
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {log.action.includes("failure") || log.action.includes("locked")
                        ? "失败"
                        : "成功"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
