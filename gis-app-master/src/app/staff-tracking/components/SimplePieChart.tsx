import Button from "@/components/Button";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import downArrowWhite from "@/public/icons/downArrowWhite.svg";

const ApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const SimplePieChart = () => {
  const [chartData] = useState<{
    options: ApexOptions;
    series: number[];
  }>({
    series: [20, 30, 10, 35],
    options: {
      chart: {
        type: "pie",
      },
      labels: ["Allocated", "Expenditure", "Releases", "Approved Cost"],
      colors: ["#5A3FFF", "#1ED6FF", "#ADE1FF", "#3DFFDC"],
      stroke: {
        show: false,
        width: 0,
      },
      legend: {
        show: false,
      },
      dataLabels: {
        dropShadow: {
          opacity: 0.3,
        },
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200,
            },
            legend: {
              position: "bottom",
            },
          },
        },
      ],
    },
  });

  return (
    <div
      className="col shadow-sm mb-3"
      style={{
        background: "#C6D9F1",
        borderRadius: "15px",
        fontSize: ".9rem",
      }}
    >
      <div className="row d-flex p-2 m-0">
        <div
          className="col pb-2 ms-3 me-3"
          style={{ borderBottom: "1px dashed #97ABBD" }}
        >
          <div className="row d-flex">
            <div className="col">
              <p className="m-0 fw-bold" style={{ fontSize: "1.563rem" }}>
                Project Brief
              </p>
            </div>
            <div className="col mt-2 text-end">
              <Button className="btn btn-sm btn-secondary fs12px">
                Export&nbsp;
                <Image
                  src={downArrowWhite}
                  alt="downArrowWhite"
                  width={10}
                  height={10}
                />
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="d-flex justify-content-center mt-4">
        <div className="col ps-3 pe-3">
          <ApexChart
            options={chartData.options}
            series={chartData.series}
            type="pie"
          />
        </div>
      </div>
    </div>
  );
};

export default SimplePieChart;
