"use client";
import { IgrSpreadsheet, IgrSpreadsheetModule } from "@infragistics/igniteui-react-spreadsheet";

[IgrSpreadsheetModule].forEach((module) => module.register());

const Home = () => {
  return (
    <div style={{ maxWidth: 600, padding: 24, margin: "auto", display: "flex", flexDirection: "column", gap: 24 }}>
      <IgrSpreadsheet width="600px" height="400px" />
    </div>
  );
};

export default Home;
