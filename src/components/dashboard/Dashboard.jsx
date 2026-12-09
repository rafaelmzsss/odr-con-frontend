import { useEffect, useState } from "react";
import { getErrorMessage } from "../../services/api";
import {
  listEmployeeReports,
  listMyReports,
  toDashboardCase,
  updateEmployeeReport,
} from "../../services/claimsService";

import Sidebar from "./Sidebar";
import { menuCustomer, menuCompany } from "./menus";
import CompanyHome from "./CompanyHome";
import CustomerHome from "./CustomerHome";
import GenericPage from "./GenericPage";
import CaseDetailDrawer from "./CaseDetailDrawer";
import PriscilaChat from "../Priscila/PriscilaChat";

export default function Dashboard({ role, name, email, profile, anonymous, onUpdateProfile, onExit }) {
  const sectionKey = `odr-active-section:${role}:${email || "anonymous"}`;
  const [active, setActive] = useState(() => sessionStorage.getItem(sectionKey) || "inicio");
  const [chatOpen, setChatOpen] = useState(anonymous);
  const [chatAnonymous, setChatAnonymous] = useState(anonymous);
  const [cases, setCases] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [notifications, setNotifications] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [caseLoadError, setCaseLoadError] = useState("");

  useEffect(() => {
    sessionStorage.setItem(sectionKey, active);
  }, [sectionKey, active]);

  useEffect(() => {
    if (anonymous) return undefined;
    const controller = new AbortController();
    const load = role === "empresa" ? listEmployeeReports : listMyReports;
    load({ signal: controller.signal })
      .then((items) => {
        setCases(items);
        setCaseLoadError("");
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setCaseLoadError(getErrorMessage(error));
      });
    return () => controller.abort();
  }, [anonymous, role]);

  const displayName =
  name || email?.split("@")[0] || (anonymous ? "Visitante anônimo" : "Usuário");

  // Chamado apenas após o backend devolver um protocolo real.
  const addCase = ({ protocol, tokenAcesso, summary }) => {
    setCases((current) => [
      {
        id: protocol,
        backendId: null,
        tokenAcesso,
        company: summary.company || "Empresa não informada",
        title: summary.category || "Novo relato enviado pela Priscila",
        detail: summary.description,
        requestedSolution: summary.requestedSolution,
        status: "Registrado",
        statusCode: "REGISTRADA",
        date: "Hoje",
        category: summary.category || "Relato",
      },
      ...current.filter((item) => item.id !== protocol),
    ]);
    setCaseLoadError("");
    if (!anonymous && !chatAnonymous && role === "pessoa") {
      listMyReports().then(setCases).catch((error) => setCaseLoadError(getErrorMessage(error)));
    }
  };

  const saveAttendance = async (item, changes) => {
    const response = await updateEmployeeReport(item.backendId, changes);
    const updated = toDashboardCase(response);
    setCases((current) => current.map((claim) =>
      claim.backendId === updated.backendId ? updated : claim,
    ));
    setSelectedCase((current) => current?.backendId === updated.backendId ? updated : current);
    return updated;
  };

  const trackCase = () => {
    setChatOpen(false);
    setActive("atendimentos");
  };

  const startAnonymousReport = () => {
    setActive("novo");
    setChatAnonymous(true);
    setChatOpen(true);
  };

  const activeMenu = (
    role === "empresa" ? menuCompany : menuCustomer
  ).find((x) => x.id === active);

  return (
    <div className="dashboard-shell">
      <Sidebar
        role={role}
        active={active}
        setActive={setActive}
        onExit={onExit}
        name={displayName}
      />

      <main className="dashboard-main">
        <header className="dash-topbar">
          <div className="breadcrumb">
            ODR-CON <span>/</span> {activeMenu?.label || "Painel"}
          </div>

          <div className="top-actions">
            <button
              onClick={() => setNotifications(!notifications)}
              className="notification-button"
            >
              ♧ <i />
            </button>

            {notifications && (
              <div className="notification-pop">
                Você está em dia! Não há novas notificações.
              </div>
            )}

            <div className="top-profile">
              <div className="avatar small">
                {displayName.slice(0, 1).toUpperCase()}
                </div>
                <span>{displayName}</span>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {active === "inicio" ? (
            role === "empresa" ? (
              <CompanyHome
                cases={cases}
                setActive={setActive}
                onSelectCase={setSelectedCase}
                casesError={caseLoadError}
              />
            ) : (
              <CustomerHome
                cases={cases}
                setActive={setActive}
                openChat={() => { setChatAnonymous(anonymous); setChatOpen(true); }}
                onSelectCase={setSelectedCase}
                casesError={caseLoadError}
              />
            )
          ) : active === "novo" ? (
            <div className="new-case-panel">
              <span className="eyebrow">NOVO ATENDIMENTO</span>
              <h1>Vamos começar uma conversa?</h1>
              <p>
                A Priscila vai ouvir você, organizar as informações e preparar
                seu relato para revisão.
              </p>
              <div className="priscila-large">✧</div>
              <button
                className="primary-button"
                onClick={() => { setChatAnonymous(anonymous); setChatOpen(true); }}
              >
                Iniciar conversa com Priscila →
              </button>
            </div>
          ) : (
            <GenericPage
            page={active}
            role={role}
            name={name}
            email={email}
            profile={profile}
            anonymous={anonymous}
            onUpdateProfile={onUpdateProfile}
            cases={cases}
            casesError={caseLoadError}
            teamMembers={teamMembers}
            setTeamMembers={setTeamMembers}
            setActive={setActive}
            onSelectCase={setSelectedCase}
            onStartAnonymous={startAnonymousReport}
            />
          )}
        </div>
      </main>

      {role === "pessoa" && (
        <button
          className="chat-launcher"
          onClick={() => {
            if (!chatOpen) setChatAnonymous(anonymous);
            setChatOpen(!chatOpen);
          }}
        >
          <span>✧</span>
          {chatOpen ? "Fechar Priscila" : "Falar com Priscila"}
        </button>
      )}

      {selectedCase && (
        <CaseDetailDrawer
          key={selectedCase.id}
          item={selectedCase}
          onClose={() => setSelectedCase(null)}
          onOpenChat={() => {
            setSelectedCase(null);
            setChatAnonymous(anonymous);
            setChatOpen(true);
          }}
          isEmployee={role === "empresa"}
          onSaveAttendance={saveAttendance}
        />
      )}

      {role === "pessoa" && (
        <PriscilaChat
          open={chatOpen}
          onClose={() => setChatOpen(false)}
          onRegistered={addCase}
          onTrackCase={trackCase}
          anonymous={chatAnonymous}
        />
      )}
    </div>
  );
}
