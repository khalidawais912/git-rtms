const RenderRichText = ({ data }: { data: string }) => {
  let parsedContent;

  try {
    const parsed = JSON.parse(data);
    parsedContent = parsed[0]?.insert || "No data available";
  } catch (error) {
    console.error("Error parsing data:", error);
    parsedContent = "Invalid data format";
  }

  return (
    <span
      className="col"
      style={{ whiteSpace: "pre-line" }}
      dangerouslySetInnerHTML={{ __html: parsedContent }}
    />
  );
};

export default RenderRichText;
