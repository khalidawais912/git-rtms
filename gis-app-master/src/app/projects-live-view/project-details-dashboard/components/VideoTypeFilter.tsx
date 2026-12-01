"use client";

import { useCallback, useEffect, useState } from "react";
import Button from "@/components/Button";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FaCircle } from "react-icons/fa";
import { useEffectEvent } from "@/hooks/useEffectEvent";

const VideoTypeFilter = () => {
  const searchParams = useSearchParams();
  const currentPath = usePathname();
  const router = useRouter();
  const dashboardType = searchParams.get("dashboardType") || undefined;

  const [selectedButton, setSelectedButton] = useState(1);

  const handleStatusChange = useCallback(
    (dashboardType: string) => {
      const query = dashboardType && `?dashboardType=${dashboardType}`;
      router.push(currentPath + query);
    },
    [router, currentPath]
  );

  const onMount = useEffectEvent(() => {
    if (dashboardType) setSelectedButton(2);
  });
  useEffect(() => onMount(), [onMount]);

  return (
    <div
      className="btn-group rounded-pill position-relative overflow-hidden bg-color-evaluation-theme-blue"
      style={{ padding: "4px" }}
      role="group"
    >
      <div
        className={`position-absolute rounded-pill border-0 fw-normal`}
        style={{
          zIndex: 1,
          margin: "4px",
          background: "#1D1F25",
          transition: "all .3s",
          top: 0,
          bottom: 0,
          left: 0,
          width: selectedButton === 2 ? "49%" : "50%",
          transform: selectedButton === 2 ? "translateX(85%)" : "translate(0)",
        }}
      ></div>
      <Button
        type="button"
        className={`btn rounded-pill border-0 fs6px shadow-none fw-bold text-white w-100 position-relative bg-transparent`}
        style={{
          zIndex: 1,
          padding: "7px",
        }}
        onClick={() => {
          setSelectedButton(1);
          handleStatusChange("");
        }}
      >
        <div className="d-flex aling-items-center" style={{ gap: "3px" }}>
          <div className="position-relative ps-1">
            <div className="position-absolute" style={{ top: 0, right: 0 }}>
              <FaCircle size={7} style={{ color: "rgba(159, 0, 0, 0.5)" }} />
            </div>

            <div
              className="position-absolute"
              style={{
                top: 2,
                right: 0,
                width: "7px",
                height: "7px",

                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <FaCircle
                size={3}
                style={{ color: "rgba(159, 0, 0, 1)", zIndex: 2 }}
              />
            </div>
          </div>
          <span>Live</span>
        </div>
      </Button>
      <Button
        type="button"
        className={`btn rounded-pill shadow-none border-0 fs6px fw-bold text-white w-100 bg-transparent`}
        style={{
          zIndex: 2,
          padding: "7px",
        }}
        onClick={() => {
          setSelectedButton(2);
        }}
      >
        Drone
      </Button>
    </div>
  );
};

export default VideoTypeFilter;
