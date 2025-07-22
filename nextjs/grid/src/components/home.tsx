"use client";
import styles from "./home.module.css";
import { IgrGrid, IgrColumn } from "@infragistics/igniteui-react-grids";

const sampleData = [
  { id: 1, name: "John", country: "USA", age: 37 },
  { id: 2, name: "Alice", country: "India", age: 32 },
  { id: 3, name: "Bob", country: "Korea", age: 25 },
  { id: 4, name: "Doe", country: "Japan", age: 20 },
];

const Home = () => {
  return (
    <div className={styles.page}>
      <IgrGrid data={sampleData} primaryKey="id" width="100%" height="300px" style={{ "--ig-size": "var(--ig-size-small)" }}>
        <IgrColumn field="name" header="Name" />
        <IgrColumn field="country" header="Country" />
        <IgrColumn field="age" header="Age" />
      </IgrGrid>
    </div>
  );
};
export default Home;
