import dynamic from "next/dynamic";

const MapCars = dynamic(() => import("./MapCarsComponent"), {
  ssr: false,
});

export default MapCars;
