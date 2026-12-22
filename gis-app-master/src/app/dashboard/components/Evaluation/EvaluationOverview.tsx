"use client";
import CustomModal from "@/components/CustomModal/CustomModal";
import Loader from "@/components/Loader/Loader";
import ActiveFilters from "@/features/monitoring-dashboard/components/ActiveFilters";
import DashboardHeader from "@/features/monitoring-dashboard/components/DashboardHeader";
import FiltersPanel from "@/features/monitoring-dashboard/components/FiltersPanel";
import { IconName } from "@/features/monitoring-dashboard/components/Icon";
import MiniCard from "@/features/monitoring-dashboard/components/MiniCard";
import mon from "@/features/monitoring-dashboard/components/MonitoringDashboard.module.css";
import { useBigScreen, useUserFilters } from "@/features/monitoring-dashboard/hooks";
import { FilterData } from "@/features/monitoring-dashboard/types";
import { fmt } from "@/features/monitoring-dashboard/utils";
import { getPcvCounts, PcvEvaluationCounts, toPcvEvaluationCounts } from "@/features/pcv";
import SplitTiles, { SplitTile } from "@/features/proformas/components/SplitTiles";
import { ProjectView } from "@/features/proformas/projectRows";
import apiClient, { AxiosError } from "@/services/client";
import { EVALUATION_MAIN_DASHBOARD_API } from "@/services/endpoints";
import { inter } from "@/styles/fonts";
import { devMap } from "@/utils";
import { Clock, Inbox, Undo2, UserRound } from "lucide-react";
import { ReactNode, useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import styles from "./EvaluationOverview.module.css";
import EvaluationOutcomeMap from "./map/EvaluationOutcomeMap";
import PCIVReportReview from "./PCIVReportReview";
import PCVReportReview from "./PCVReportReview";
import { MethodologyTile } from "@/features/methodology";
import { EcmTile } from "@/features/ecm";
import ProjectsTable from "./ProjectsTable/ProjectsTable";
import { OUTCOME_CARDS } from "./outcomes";
import { EvaluationMainDashboard, ProjectsList } from "./types";
import { PcivApiError } from "@/features/pciv";
import { EvaluationDashboardType, EvaluationListFilter, getEvaluationList, withDashboardType } from "@/features/proformas/pc4Lists";

const SUBMITTED_COLUMNS = [
  "id",
  "gsNo",
  "name",
  "sectorName",
  "cost",
  "sponsoringAgencyName",
  "executingAgencyName",
  "city",
  "divisionName",
  "districtName",
  "isSNE",
];
const VISIT_COLUMNS = [...SUBMITTED_COLUMNS, "userName"];

interface Config {
  modalId: string;
  filter: string;
  label: string;
  columns: string[];
  allowOpen?: boolean;
  dashboardType?: EvaluationDashboardType;
}

interface Props {
  data?: EvaluationMainDashboard;
  role: string;
  filters: FilterData[];
  onFiltersChange: (filters: FilterData[]) => void;
}

const EvaluationOverview = ({ data, role, filters, onFiltersChange }: Props) => {
  const fields = useUserFilters();
  const { bigScreen, toggleBigScreen } = useBigScreen();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const closeFilters = useCallback(() => setFiltersOpen(false), []);
  const [projects, setProjects] = useState<ProjectsList[]>();
  const [pcv, setPcv] = useState<PcvEvaluationCounts>({});
  const [impact, setImpact] = useState<EvaluationMainDashboard>();

  useEffect(() => {
    let live = true;
    getPcvCounts().then((counts) => live && setPcv(toPcvEvaluationCounts(counts)));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    let live = true;
    apiClient
      .post(
        withDashboardType(`${EVALUATION_MAIN_DASHBOARD_API}/dashboard`, EvaluationDashboardType.Impact),
        filters.length ? filters : undefined,
      )
      .then((response) => live && setImpact(response.data?.data ?? undefined))
      .catch(() => live && setImpact(undefined));
    return () => {
      live = false;
    };
  }, [filters]);

  const load = async (filter: string, dashboardType?: EvaluationDashboardType) => {
    setProjects([]);
    try {
      setProjects(await getEvaluationList(filter as EvaluationListFilter, dashboardType));
    } catch (err) {
      toast.error(err instanceof PcivApiError ? err.message : (err as AxiosError).message);
    }
  };

  const keysOf = (columns: string[]) =>
    projects?.length ? Object.keys(projects[0]).filter((k) => columns.includes(k)).map((k) => k as keyof ProjectsList) : undefined;

  const opens = (config: Config, trigger: ReactNode) => {
    const keys = keysOf(config.columns);
    return (
      <CustomModal
        key={config.modalId}
        HeaderRightPos={0}
        HeaderTopPos={17}
        buttonColumn=""
        isFullscreen
        modalId={config.modalId}
        allowOpen={config.allowOpen ?? true}
        onOpen={() => load(config.filter, config.dashboardType)}
        button={trigger}
        body={
          <div className="container-fluid border-0 p-0">
            {projects && keys ? (
              <ProjectsTable role={role} keys={keys} label={config.label} projectsData={projects} setProjectsData={setProjects} />
            ) : (
              <Loader />
            )}
          </div>
        }
      />
    );
  };

  const mini = (config: Config, value: number | undefined, icon: IconName, label: string, color: string) => {
    const none = config.allowOpen === false;
    return opens(config, <MiniCard icon={icon} value={value === undefined ? "—" : fmt(value)} label={label} color={color} disabled={none} />);
  };

  const listHref = (view: ProjectView) => (type: string) => `/proformas/all?type=${type}&view=${view}&dashboardType=EVALUATION`;
  const statusTiles: SplitTile[] = [
    {
      key: "submittedByDept",
      label: "Submitted by Department",
      icon: <Inbox size={22} />,
      color: "var(--blue)",
      counts: { pc4: data?.totalSubmittedPCIvs, pc5: pcv.submittedByDept },
      href: listHref("submittedByDept"),
    },
    {
      key: "inProgress",
      label: "In Progress",
      icon: <Clock size={22} />,
      color: "var(--navy)",
      counts: { pc4: data?.pCivInProgress, pc5: pcv.inProgress },
      href: listHref("inProgress"),
    },
    {
      key: "assigned",
      label: "Ready for Evaluation",
      icon: <UserRound size={22} />,
      color: "var(--pc5)",
      counts: { pc4: data?.readyForEvaluation ?? data?.assignedToEvaluator, pc5: pcv.assigned },
      notes: { pc4: "To Evaluator", pc5: "To Impact Assessment" },
      href: listHref("assigned"),
    },
    {
      key: "referBack",
      label: "Refer Back",
      icon: <Undo2 size={22} />,
      color: "var(--rose)",
      counts: { pc4: data?.refferBackPcIV, pc5: pcv.referBack },
      href: listHref("referBack"),
    },
  ];

  const visits = (data?.noOfVisitsMultipleSitesOrUmbrella ?? 0) + (data?.noOfVisitsSingle ?? 0);
  const evaluatedProjects = data && (data.evaluatedProjects ?? visits);
  const impactProjects =
    impact && (impact.evaluatedProjects ?? (impact.noOfVisitsMultipleSitesOrUmbrella ?? 0) + (impact.noOfVisitsSingle ?? 0));

  const outcomes = (source: EvaluationMainDashboard | undefined, prefix: string, dashboardType?: EvaluationDashboardType) =>
    OUTCOME_CARDS.map((o) =>
      mini(
        { modalId: `${prefix}${o.outcome}`, filter: o.outcome, label: `${o.label} Projects`, columns: VISIT_COLUMNS, allowOpen: !!source?.[o.key], dashboardType },
        source?.[o.key],
        o.icon,
        o.label,
        o.color,
      ),
    );
  const lowerRole = role.toLowerCase();
  const reviews = lowerRole.includes("director") || lowerRole === "department head" || lowerRole === "super admin";

  return (
    <div className={`${mon.root} ${inter.className} ${bigScreen ? mon.big : ""}`} aria-busy={!data}>
      <DashboardHeader
        section="Evaluation"
        filterCount={filters.length}
        onOpenFilters={() => setFiltersOpen(true)}
        filtersOpen={filtersOpen}
        bigScreen={bigScreen}
        onToggleBigScreen={toggleBigScreen}
        chartsHref="/charts"
      />
      <ActiveFilters applied={filters} fields={fields} onChange={onFiltersChange} onClear={() => onFiltersChange([])} />

      <SplitTiles tiles={statusTiles} label="PC-IV and PC-V status" />

      {reviews && (
        <section className={styles.reviews} aria-label="Reviews">
          <PCIVReportReview />
          <PCVReportReview />
          <MethodologyTile />
          <EcmTile />
        </section>
      )}

      <section className={styles.panels}>
        <div className={mon.panel}>
          <div className={mon.panelH}>
            <h2>Projects Evaluated</h2>
            <span className={mon.phNote}>
              <span className={mon.num}>{evaluatedProjects === undefined ? "—" : fmt(evaluatedProjects)}</span> projects
              {data?.evaluatedReports != null && (
                <>
                  {" · "}
                  <span className={mon.num}>{fmt(data.evaluatedReports)}</span> reports
                </>
              )}
            </span>
          </div>
          <div className={mon.pair}>
            {mini(
              { modalId: "umbrella", filter: "umbrella", label: "No. of Visits (Umbrella)", columns: VISIT_COLUMNS },
              data?.noOfVisitsMultipleSitesOrUmbrella,
              "umbrella",
              "No. of Visits (Umbrella)",
              "var(--teal)",
            )}
            {mini(
              { modalId: "single", filter: "single", label: "No. of Visits (Single)", columns: VISIT_COLUMNS },
              data?.noOfVisitsSingle,
              "box",
              "No. of Visits (Single)",
              "var(--info)",
            )}
          </div>
        </div>

        <div className={mon.panel}>
          <div className={mon.panelH}>
            <h2>
              Evaluation Reports <span className={styles.against}>(against submitted PC-IV)</span>
            </h2>
            <span className={mon.phNote}>Outcome of evaluated projects</span>
          </div>
          <div className={styles.four}>{outcomes(data, "")}</div>
        </div>
      </section>

      <section className={styles.panels}>
        <div className={mon.panel}>
          <div className={mon.panelH}>
            <h2>Project Impact Evaluated</h2>
          </div>
          <div className={styles.one}>
            {mini(
              { modalId: "impactAll", filter: "evaluated", label: "Projects Impact Evaluated", columns: VISIT_COLUMNS, allowOpen: !!impactProjects, dashboardType: EvaluationDashboardType.Impact },
              impactProjects,
              "chart",
              "No. of Projects Evaluated",
              "var(--teal)",
            )}
          </div>
        </div>

        <div className={mon.panel}>
          <div className={mon.panelH}>
            <h2>
              Impact Evaluation Reports <span className={styles.against}>(against submitted PC-V)</span>
            </h2>
            <span className={mon.phNote}>Outcome of impact evaluated projects</span>
          </div>
          <div className={styles.four}>{outcomes(impact, "impact-", EvaluationDashboardType.Impact)}</div>
        </div>
      </section>

      <section className={`${mon.main2} ${mon.main2Full}`}>
        {devMap && data ? <EvaluationOutcomeMap evaluation={data} impact={impact} /> : <div className={mon.map2} />}
      </section>

      <FiltersPanel
        open={filtersOpen}
        onClose={closeFilters}
        fields={fields}
        applied={filters}
        onApply={onFiltersChange}
        onReset={() => onFiltersChange([])}
      />
    </div>
  );
};

export default EvaluationOverview;
