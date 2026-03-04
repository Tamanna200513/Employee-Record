import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function EmployeeTable() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [selected, setSelected] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const navigate = useNavigate();

  // Fetch Employees
  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/employees");
      setEmployees(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  // Fetch Departments
  const fetchDepartments = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/departments");
      setDepartments(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedDept, itemsPerPage]);

  // Filter Logic
  const filteredEmployees = employees.filter((emp) => {
    const name = emp.emp_name?.toLowerCase() || "";

    return (
      (selectedDept === "" || emp.dept_id === Number(selectedDept)) &&
      name.includes(search.toLowerCase())
    );
  });

  // Pagination Logic
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentEmployees = filteredEmployees.slice(
    indexOfFirst,
    indexOfLast
  );

  const totalPages = Math.ceil(
    filteredEmployees.length / itemsPerPage
  );

  // Single Delete
  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:5000/employees/${id}`);
      setEmployees((prev) =>
        prev.filter((emp) => emp.emp_id !== id)
      );
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="text-center">Employee Table</h2>

      {/* Filters */}
      <div className="d-flex mb-3 gap-2">
        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="form-select w-auto"
        >
          <option value="">All Departments</option>
          {departments.map((dept) => (
            <option key={dept.dept_id} value={dept.dept_id}>
              {dept.dept_name}
            </option>
          ))}
        </select>

        <input
          type="text"
          className="form-control w-25"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <table className="table table-bordered table-hover">
        <thead className="table-dark">
          <tr>
            <th>
              <input
                type="checkbox"
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelected(currentEmployees.map(emp => emp.emp_id));
                  } else {
                    setSelected([]);
                  }
                }}
              />
            </th>
            <th>Emp Name</th>
            <th>Salary</th>
            <th>Date of Birth</th>
            <th>Department</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {currentEmployees.length === 0 ? (
            <tr>
              <td colSpan="6" className="text-center text-danger">
                No Employee Found
              </td>
            </tr>
          ) : (
            currentEmployees.map((emp) => {
              const id = emp.emp_id;
              return (
                <tr key={id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.includes(id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelected([...selected, id]);
                        } else {
                          setSelected(selected.filter(item => item !== id));
                        }
                      }}
                    />
                  </td>
                  <td>{emp.emp_name}</td>
                  <td>₹ {emp.salary}</td>
                  <td>
                    {emp.dob
                      ? new Date(emp.dob).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td>{emp.dept_name}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary me-2"
                      onClick={() => navigate(`/edit/${id}`)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Bottom Action Row */}
      <div className="d-flex align-items-center mt-4">

        {/* Delete Selected */}
        <button
          className="btn btn-danger me-2"
          disabled={selected.length === 0}
          onClick={async () => {
            try {
              await Promise.all(
                selected.map(id =>
                  axios.delete(`http://127.0.0.1:5000/employees/${id}`)
                )
              );

              setEmployees(prev =>
                prev.filter(emp => !selected.includes(emp.emp_id))
              );

              setSelected([]);
            } catch (error) {
              console.error("Bulk delete error:", error);
            }
          }}
        >
          Delete Selected
        </button>

        {/* Export */}
        <button
          className="btn btn-success me-3"
          onClick={() => {
            const worksheet = XLSX.utils.json_to_sheet(filteredEmployees);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");

            const excelBuffer = XLSX.write(workbook, {
              bookType: "xlsx",
              type: "array"
            });

            const data = new Blob([excelBuffer], {
              type:
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            });

            saveAs(data, "employees.xlsx");
          }}
        >
          Export to Excel
        </button>

        {/* Right Side Pagination */}
        <div className="ms-auto d-flex align-items-center">

          {/* Items Dropdown */}
          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="form-select w-auto me-3"
          >
            <option value={10}>10</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>

          {/* Prev */}
          <button
            className="btn btn-sm btn-outline-dark me-1"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            &laquo;
          </button>

          {/* Page Numbers */}
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              className={`btn btn-sm me-1 ${
                currentPage === i + 1
                  ? "btn-dark"
                  : "btn-outline-dark"
              }`}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}

          {/* Next */}
          <button
            className="btn btn-sm btn-outline-dark"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            &raquo;
          </button>

        </div>
      </div>

      {/* Add Button */}
      <div className="text-end mt-3">
        <Link to="/form" className="btn btn-primary rounded-circle">
          +
        </Link>
      </div>

    </div>
  );
}

export default EmployeeTable;