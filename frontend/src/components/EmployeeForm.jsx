import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function EmployeeForm() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    emp_name: "",
    salary: "",
    dob: "",
    dept_id: "",
  });

  const [departments, setDepartments] = useState([]);
  const [errors, setErrors] = useState({});

 
  // Load Departments

  useEffect(() => {
    axios
      .get("http://127.0.0.1:5000/departments")
      .then((res) => setDepartments(res.data))
      .catch((err) => console.log(err));
  }, []);

 
  // Handle Input Change
 
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };


  // Validation Function
 
  const validate = () => {
    let tempErrors = {};

    // Name validation
    if (!formData.emp_name.trim()) {
      tempErrors.emp_name = "Name is required";
    }

    // Salary validation
    if (!formData.salary) {
      tempErrors.salary = "Salary is required";
    } else if (formData.salary <= 0) {
      tempErrors.salary = "Salary must be greater than 0";
    } else if (formData.salary > 1000000) {
      tempErrors.salary = "Salary must be less than 10,00,000";
    }

    // DOB validation (18+ age)
    if (!formData.dob) {
      tempErrors.dob = "Date of Birth is required";
    } else {
      const today = new Date();
      const birthDate = new Date(formData.dob);
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();

      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      if (age < 18) {
        tempErrors.dob = "Employee must be at least 18 years old";
      }
    }

    // Department validation
    if (!formData.dept_id) {
      tempErrors.dept_id = "Department is required";
    }

    setErrors(tempErrors);

    return Object.keys(tempErrors).length === 0;
  };

  
  // Submit Form
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      await axios.post("http://127.0.0.1:5000/employees", formData);
      alert("Employee Added Successfully");
      navigate("/");
    } catch (err) {
      console.log(err);
      alert("Error while saving");
    }
  };

  return (
    <div className="container mt-5">
      <div className="col-md-6 mx-auto shadow p-4 rounded">
        <h3 className="text-center mb-4">Add Employee</h3>

        <form onSubmit={handleSubmit}>

          {/* Name */}
          <input
            type="text"
            name="emp_name"
            className="form-control mb-2"
            placeholder="Employee Name"
            value={formData.emp_name}
            onChange={handleChange}
          />
          {errors.emp_name && (
            <small className="text-danger">{errors.emp_name}</small>
          )}

          {/* Salary */}
          <input
            type="number"
            name="salary"
            className="form-control mb-2 mt-3"
            placeholder="Salary"
            value={formData.salary}
            onChange={handleChange}
          />
          {errors.salary && (
            <small className="text-danger">{errors.salary}</small>
          )}

          {/* DOB */}
          <input
            type="date"
            name="dob"
            className="form-control mb-2 mt-3"
            value={formData.dob}
            onChange={handleChange}
          />
          {errors.dob && (
            <small className="text-danger">{errors.dob}</small>
          )}

          {/* Department */}
          <select
            name="dept_id"
            className="form-select mb-2 mt-3"
            value={formData.dept_id}
            onChange={handleChange}
          >
            <option value="">Select Department</option>

            {departments.map((dept) => (
              <option key={dept.dept_id} value={dept.dept_id}>
                {dept.dept_name}
              </option>
            ))}
          </select>
          {errors.dept_id && (
            <small className="text-danger">{errors.dept_id}</small>
          )}

          <button className="btn btn-primary w-100 mt-4">
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default EmployeeForm;