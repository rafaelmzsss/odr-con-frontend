import { ENDPOINTS, request, downloadFile } from "./api";

export const CLAIM_STATUS = Object.freeze({
  REGISTERED: "REGISTRADA",
  PENDING: "PENDENTE",
  IN_REVIEW: "EM_ANALISE",
  WAITING_CUSTOMER: "AGUARDANDO_CLIENTE",
  COMPLETED: "CONCLUIDA",
  CANCELED: "CANCELADA",
});

const STATUS_LABELS = Object.freeze({
  REGISTRADA: "Registrado",
  PENDENTE: "Pendente",
  EM_ANALISE: "Em análise",
  AGUARDANDO_CLIENTE: "Aguardando cliente",
  CONCLUIDA: "Concluído",
  CANCELADA: "Cancelado",
});

export function toDashboardCase(report) {
  const created = report?.criadoEm ? new Date(report.criadoEm) : null;
  const statusCode = String(report?.status ?? CLAIM_STATUS.REGISTERED).toUpperCase();
  return {
    id: report?.protocolo || String(report?.id ?? ""),
    backendId: report?.id,
    title: report?.tipoRegistro || "Reclamação",
    category: report?.tipoRegistro || "Relato",
    detail: report?.textoOriginal || "",
    company: report?.empresa || "Empresa não informada",
    requestedSolution: report?.solucaoSolicitada || "",
    collaboratorSolution: report?.solucaoColaborador || "",
    statusCode,
    status: STATUS_LABELS[statusCode] || statusCode,
    createdAt: created && !Number.isNaN(created.getTime()) ? created.toISOString() : null,
    date: created && !Number.isNaN(created.getTime())
      ? created.toLocaleDateString("pt-BR")
      : "—",
  };
}

export async function listMyReports({ signal } = {}) {
  const reports = await request(ENDPOINTS.myReports, { signal });
  return Array.isArray(reports) ? reports.map(toDashboardCase) : [];
}

export async function listEmployeeReports({ signal } = {}) {
  const reports = await request(ENDPOINTS.employeeReports, { signal });
  return Array.isArray(reports) ? reports.map(toDashboardCase) : [];
}

export async function getReportByAccessToken(token, { signal } = {}) {
  const cleanToken = String(token ?? "").trim();
  if (!cleanToken) return null;
  const report = await request({
    method: "GET",
    path: `/api/reclamacoes/acompanhar/${encodeURIComponent(cleanToken)}`,
  }, { signal, skipAuth: true });
  return toDashboardCase(report);
}

export async function updateEmployeeReport(reportId, { status, solucaoColaborador }, { signal } = {}) {
  return request({
    method: "PUT",
    path: `/api/reclamacoes/${encodeURIComponent(reportId)}/atendimento`,
  }, {
    body: { status, solucaoColaborador },
    signal,
  });
}

export function downloadReportByProtocol(protocol) {
  const clean = String(protocol ?? "").trim();
  return downloadFile(`/api/reports/${encodeURIComponent(clean)}/relatorio`, `relatorio-${clean}.pdf`);
}

export function downloadReportByAccessToken(token) {
  const clean = String(token ?? "").trim();
  return downloadFile(`/api/reclamacoes/acompanhar/${encodeURIComponent(clean)}/relatorio`, "relatorio-atendimento.pdf");
}
