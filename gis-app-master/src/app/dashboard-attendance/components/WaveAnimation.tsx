"use client";
import { motion } from "framer-motion";
import Image from "next/image";

const WaveAnimation = () => {
  return (
    <>
      <motion.div
        initial={{ x: 0, y: 150 }}
        animate={{ x: 0, y: -50 }}
        transition={{ duration: 2, ease: "easeInOut" }}
        style={{ position: "absolute", zIndex: 1, left: -50, right: 0 }}
      >
        <Image unoptimized width={1440} height={200}
          src="/images/attendance/wave1Blue.png"
          alt="Wave1Blue"
          style={{ width: "100%", height: "200px", opacity: "0.4" }}
        />
      </motion.div>

      <motion.div
        initial={{ x: -300, y: 100 }}
        animate={{ x: 0, y: -50 }}
        transition={{ duration: 3, ease: "easeInOut" }}
        style={{ position: "absolute", zIndex: 0, left: 0, right: 0 }}
      >
        <Image unoptimized width={1440} height={200}
          src="/images/attendance/wave2Blue.png"
          alt="Wave2Blue"
          style={{ width: "100%", height: "200px", opacity: "0.6" }}
        />
      </motion.div>
    </>
  );
};

export default WaveAnimation;
