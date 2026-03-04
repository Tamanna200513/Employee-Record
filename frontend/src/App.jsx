import { Routes, Route } from "react-router-dom";
import EditForm from "./components/EditForm";
import { useEffect, useState } from "react";
import axios from "axios";

import EmployeeForm from "./components/EmployeeForm";
import EmployeeTable from "./components/EmployeeTable";

function App() {
  const [employees, setEmployees] = useState([]);

  // Fetch All Employees
  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/employees");
      setEmployees(res.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div>
      <Routes>
        <Route
          path="/"
          element={
            <EmployeeTable
              employees={employees}
              fetchEmployees={fetchEmployees}
            />
          }
        />

        <Route
          path="/form"
          element={
            <EmployeeForm
              fetchEmployees={fetchEmployees}
            />
          }
        />
        <Route path="/edit/:id" element={<EditForm />} />
      </Routes>
    </div>
  );
}

export default App;
