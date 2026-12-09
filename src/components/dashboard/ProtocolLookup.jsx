import { useState } from "react";
import Status from "./Status";
import { ApiError, getErrorMessage } from "../../services/api";
import { getReportByAccessToken, downloadReportByAccessToken } from "../../services/claimsService";

export default function ProtocolLookup() {
  const [token, setToken] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setResult(null);
    setError("");
    setNotFound(false);
    setLoading(true);
    try {
      setResult(await getReportByAccessToken(token));
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 404) setNotFound(true);
      else setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">ACOMPANHAMENTO</span>
          <h1>Consultar atendimento</h1>
          <p>
            Informe o token de acesso que a Priscila mostrou ao confirmar
            seu relato para consultar o status e a resposta do colaborador.
          </p>
        </div>
      </div>

      <form className="protocol-card" onSubmit={submit}>
        <label className="field">
          <span>Token de acesso</span>
          <input
            value={token}
            onChange={(event) => setToken(event.target.value.slice(0, 255))}
            maxLength={255}
            placeholder="Cole o token de acesso recebido"
          />
        </label>

        <button className="primary-button" type="submit" disabled={loading || !token.trim()}>
          {loading ? "Consultando…" : "Consultar atendimento →"}
        </button>

        {error && <p className="protocol-error" role="alert">{error}</p>}

        {notFound && (
          <p className="protocol-error">Não encontramos esse atendimento. Confira o token e tente novamente.</p>
        )}

        {result && (
          <div className="protocol-result">
            <span className="eyebrow">ATENDIMENTO LOCALIZADO</span>
            <h3>{result.title}</h3>
            <p>{result.detail}</p>
            {result.company && <p><strong>Empresa citada:</strong> {result.company}</p>}
            {result.requestedSolution && <p><strong>Solução solicitada:</strong> {result.requestedSolution}</p>}
            <p><strong>Resposta do colaborador:</strong> {result.collaboratorSolution || "Ainda não informada."}</p>
            <Status>{result.status}</Status>
            <small>Protocolo {result.id} · {result.date}</small>
            {result.statusCode === "CONCLUIDA" && (
              <button className="primary-button" type="button" disabled={downloading} onClick={async () => {
                setDownloading(true);
                setError("");
                try { await downloadReportByAccessToken(token); }
                catch (downloadError) { setError(getErrorMessage(downloadError)); }
                finally { setDownloading(false); }
              }}>
                {downloading ? "Gerando relatório…" : "Baixar relatório em PDF"}
              </button>
            )}
          </div>
        )}
      </form>
    </>
  );
}
