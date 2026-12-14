"use client";
import { ReportHistoryUser } from "@/features/users";
import AlertMessage from "@/components/AlertMessage";
import Button from "@/components/Button";
import Loader from "@/components/Loader/Loader";
import Spinner from "@/components/Spinner";
import { triggerEscapeKeyPress } from "@/utils";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  getPcivButtons,
  getPcivForwardTargets,
  PcivApiError,
  pressPcivButton,
} from "../services";
import {
  PCIV_ACTION,
  PCIV_BUTTON_LABEL,
  PCIV_CONFIRM,
  PCIV_REMARKS_REQUIRED,
} from "../constants";
import {
  PcivButton,
  PcivButtonsResponse,
  PcivPanelLabels,
  PcivPerson,
  PcivReportTrail,
} from "../types";

const RemarksEditor = dynamic(() => import("@/components/RemarksEditor/RemarksEditor"), {
  ssr: false,
});

interface Props {
  pcivId: number;
  userId: number;
  users: ReportHistoryUser[];
  history: PcivReportTrail[];
  onDone: () => void;
  onClose?: () => void;
  labels?: PcivPanelLabels;
}

const buttonStyle = (enabled: boolean) => ({
  background: enabled ? "rgba(0, 57, 206,.05)" : "rgba(201, 201, 201,.5)",
  color: enabled ? "#0039CE" : "#454545",
});

const PcivActionPanel = ({
  pcivId,
  userId,
  users,
  history,
  onDone,
  onClose,
  labels,
}: Props) => {
  const [view, setView] = useState<PcivButtonsResponse>();
  const actionOf = (button: PcivButton) => view?.actions?.find((a) => a.key === button);
  const buttonLabel = (button: PcivButton) =>
    labels?.buttons?.[button] ?? actionOf(button)?.label ?? PCIV_BUTTON_LABEL[button];
  const [targets, setTargets] = useState<PcivPerson[]>([]);
  const [isLoading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState<PcivButton | null>(null);

  const [remarks, setRemarks] = useState("");
  const [remarksError, setRemarksError] = useState("");
  const [isReferback, setReferback] = useState(false);
  const [toUserId, setToUserId] = useState<number>();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const buttonsView = await getPcivButtons(pcivId);
      setView(buttonsView);
      const people = buttonsView.buttons.includes("forward")
        ? await getPcivForwardTargets(pcivId)
        : [];
      setTargets(people);
      setToUserId(people.length === 1 ? people[0].userId : undefined);
    } catch (err) {
      setLoadError(
        err instanceof PcivApiError ? err.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }, [pcivId]);

  useEffect(() => {
    load();
  }, [load]);

  const referBackTo = useMemo(() => {
    const sentToMe = history.find(
      (h) => h.mark_to === userId && h.action !== PCIV_ACTION.REFER_BACK,
    );
    return sentToMe
      ? users.find((u) => u.id === sentToMe.mark_From)?.fullName
      : undefined;
  }, [history, userId, users]);

  const press = async (button: PcivButton) => {
    if (PCIV_REMARKS_REQUIRED.has(button) && !remarks.trim()) {
      setRemarksError("Remarks are required.");
      return;
    }
    if (button === "forward" && !toUserId) return;
    if (
      PCIV_CONFIRM.has(button) &&
      !window.confirm(`${buttonLabel(button)}? This cannot be undone.`)
    ) {
      return;
    }

    setRemarksError("");
    setBusy(button);
    try {
      const result = await pressPcivButton(pcivId, button, {
        remarks: remarks.trim(),
        toUserId,
      });
      toast.success(`${buttonLabel(button)}: now ${result.statusName}`);
      if (onClose) onClose();
      else triggerEscapeKeyPress();
      onDone();
    } catch (err) {
      toast.error(err instanceof PcivApiError ? err.message : "Something went wrong");
      if (err instanceof PcivApiError && (err.code === 403 || err.code === 409)) {
        await load();
        onDone();
      }
    } finally {
      setBusy(null);
    }
  };

  if (isLoading) return <Loader />;
  if (loadError) {
    return <AlertMessage variant="danger">{loadError}</AlertMessage>;
  }
  if (!view) return null;

  const buttons = view.buttons;
  const has = (b: PcivButton) => buttons.includes(b);
  const isBusy = busy !== null;

  const statusLine = (
    <p className="mb-3">
      <span className="badge bg-secondary me-2">{view.statusName}</span>
      {view.withUser && <span className="text-secondary">With: {view.withUser}</span>}
    </p>
  );

  if (buttons.length === 0) {
    return (
      <>
        {statusLine}
        <p className="mb-0">Response Submitted</p>
      </>
    );
  }

  const actionButtons: PcivButton[] = isReferback
    ? ["referBack"]
    : buttons.filter((b) => b !== "referBack");

  return (
    <>
      {statusLine}
      {view.note && <AlertMessage variant="warning">{view.note}</AlertMessage>}

      <p className="mb-1 fw-normal fs18px">
        Description Level{" "}
        {remarksError && (
          <span className="text-danger mt-1 fs14px">- {remarksError}</span>
        )}
      </p>
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="mb-2">
          <RemarksEditor
            placeholder="Description"
            ariaLabel="Description Level"
            onChange={(value) => {
              setRemarks(value);
              setRemarksError("");
            }}
          />
        </div>

        <div className="row mx-0 mb-3">
          {has("referBack") && (
            <div className="col-12 mb-2">
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id={`referback-${pcivId}`}
                  checked={isReferback}
                  onChange={() => setReferback(!isReferback)}
                />
                <label className="form-check-label" htmlFor={`referback-${pcivId}`}>
                  Referback: {referBackTo ?? "one level back"}
                </label>
              </div>
            </div>
          )}

          {!isReferback && has("forward") && (
            <div className="col-12 mb-2 px-0">
              {targets.length === 0 ? (
                <p className="text-danger mb-0">There is no one to forward to.</p>
              ) : targets.length === 1 ? (
                <p className="mb-0">
                  {`${labels?.forwardTo ?? "Forward To"}: ${targets[0].name} (${targets[0].designation})`}
                </p>
              ) : (
                <select
                  value={toUserId ?? ""}
                  onChange={(e) =>
                    setToUserId(e.target.value ? parseInt(e.target.value) : undefined)
                  }
                  className="form-select fs-6"
                  aria-label="Select the next level"
                >
                  <option value="">Select person to forward to</option>
                  {targets.map((person) => (
                    <option key={person.userId} value={person.userId}>
                      {person.name} ({person.designation})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>

        <div className="row d-flex justify-content-end m-0 gap-2">
          {actionButtons.map((button) => {
            const action = actionOf(button);
            const enabled = !isBusy && action?.enabled !== false && (button !== "forward" || !!toUserId);
            return (
              <div key={button} className="col-auto">
                <Button
                  type="button"
                  disabled={!enabled}
                  onClick={() => press(button)}
                  title={action?.enabled === false ? action.disabledReason ?? undefined : undefined}
                  className="btn rounded-pill fs18px fw-normal px-3"
                  style={buttonStyle(enabled)}
                >
                  {buttonLabel(button)} {busy === button && <Spinner />}
                </Button>
              </div>
            );
          })}
        </div>
      </form>
    </>
  );
};

export default PcivActionPanel;
