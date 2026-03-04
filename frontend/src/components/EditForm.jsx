import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

function EditForm() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [formData, setFormData] = useState({
        name: "",
        salary: "",
        dob: "",
        department: "",
    });

    const [departments, setDepartments] = useState([]);

    // Date format converter
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toISOString().split("T")[0];
    };

    // Fetch Employee Data
    useEffect(() => {
        axios
            .get(`http://127.0.0.1:5000/employees/${id}`)
            .then((res) => {
                const data = res.data;

                setFormData({
                    name: data.emp_name,
                    salary: data.salary,
                    dob: formatDate(data.dob), 
                    department: data.dept_id,  
                });
            })
            .catch((err) => {
                console.error("Error fetching employee:", err);
            });
    }, [id]);

    //Fetch Departments
    useEffect(() => {
        axios
            .get("http://127.0.0.1:5000/departments")
            .then((res) => {
                setDepartments(res.data);
            })
            .catch((err) => {
                console.error("Error fetching departments:", err);
            });
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await axios.put(`http://127.0.0.1:5000/employees/${id}`, {
                salary: formData.salary,
                department_id: formData.department,
            });

            alert("Employee Updated Successfully");
            navigate("/");
        } catch (error) {
            console.error("Error updating employee:", error);
            alert("Something went wrong ");
        }
    };

    return (
        <div className="container d-flex justify-content-center mt-5">
            <div className="col-md-6 shadow p-4 rounded">
                <h2 className="text-center mb-4">Edit Employee</h2>

                <form onSubmit={handleSubmit}>

                    {/* Name (Read Only) */}
                    <div className="mb-3">
                        <label className="form-label">Name:</label>
                        <input
                            type="text"
                            className="form-control"
                            value={formData.name}
                            readOnly
                        />
                    </div>

                    {/* Salary (Editable) */}
                    <div className="mb-3">
                        <label className="form-label">Salary:</label>
                        <input
                            type="number"
                            name="salary"
                            className="form-control"
                            value={formData.salary}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* DOB (Read Only + Correct Format) */}
                    <div className="mb-3">
                        <label className="form-label">Date of Birth:</label>
                        <input
                            type="date"
                            className="form-control"
                            value={formData.dob}
                            readOnly
                        />
                    </div>

                    {/* Department (Backend Data) */}
                    <div className="mb-3">
                        <label className="form-label">Department:</label>
                        <select
                            name="department"
                            className="form-select"
                            value={formData.department}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Department</option>

                            {departments.map((dept) => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="btn btn-success w-100">
                        Update
                    </button>
                </form>
            </div>
        </div>
    );
}

export default EditForm;