import Metric from "./Metric";
import Status from "./Status";

export default function CompanyHome({ cases = [], setActive, metrics = null, onSelectCase, casesError = "" }) {
  const hasMetrics = metrics && Object.values(metrics).some((value) => value !== null && value !== undefined);

  return (
    <>
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">PAINEL DO COLABORADOR</span>
          <h1>Atendimentos</h1>
          <p>Acompanhe os relatos confirmados e registre respostas para os clientes.</p>
        </div>
        <button className="outline-button" onClick={() => setActive("relatorios")}>Ver relatórios ↗</button>
      </div>

      {hasMetrics ? (
        <div className="metric-grid">
          {metrics.totalCases != null && <Metric label="Atendimentos recebidos" value={metrics.totalCases} delta="" icon="▤" />}
          {metrics.inProgress != null && <Metric label="Em andamento" value={metrics.inProgress} delta="" icon="◷" />}
          {metrics.resolved != null && <Metric label="Resolvidos" value={metrics.resolved} delta="" icon="✓" />}
          {metrics.averageTime != null && <Metric label="Tempo médio" value={metrics.averageTime} delta="" icon="◷" />}
        </div>
      ) : (
        <div className="data-empty-state company-overview-empty">
          <span aria-hidden="true">✧</span>
          <h3>Os indicadores aparecerão aqui</h3>
          <p>Assim que a plataforma receber dados reais de atendimento, os indicadores da empresa serão calculados e exibidos.</p>
        </div>
      )}

      <div className="section-heading">
        <div><span className="eyebrow">ACOMPANHAMENTO</span><h2>Atendimentos recentes</h2></div>
        <button className="outline-button" onClick={() => setActive("atendimentos")}>Ver todos →</button>
      </div>

      {cases.length ? (
        <div className="table-card">
          <div className="table-head"><span>Protocolo / assunto</span><span>Empresa citada</span><span>Data</span><span>Status</span><span /></div>
          {cases.slice(0, 5).map((item) => (
            <div className="table-row" key={item.id}>
              <div><strong>{item.title}</strong><small>{item.id}</small></div>
              <span>{item.company || "—"}</span>
              <span>{item.date || "—"}</span>
              <Status>{item.status || "Registrado"}</Status>
              <button className="text-button" onClick={() => onSelectCase?.(item)}>Ver e responder →</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="data-empty-state">
          <span aria-hidden="true">✧</span>
          <h3>{casesError ? "Não foi possível carregar os atendimentos" : "Nenhum atendimento registrado"}</h3>
          <p>{casesError || "Os relatos confirmados aparecerão aqui, independentemente da empresa citada na conversa."}</p>
        </div>
      )}
    </>
  );
}
