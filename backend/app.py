from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)


# DB CONNECTION FUNCTION

def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="@tamanna992",
        database="college"
    )



# GET ALL DEPARTMENTS

@app.route('/departments', methods=['GET'])
def get_departments():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT dept_id, dept_name FROM department")
    departments = cursor.fetchall()

    cursor.close()
    connection.close()

    return jsonify(departments)



# ADD EMPLOYEE (CREATE)

@app.route('/employees', methods=['POST'])
def add_employee():
    data = request.json

    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
    INSERT INTO employee (emp_name, salary, dob, dept_id)
    VALUES (%s, %s, %s, %s)
    """

    values = (
        data['emp_name'],
        data['salary'],
        data['dob'],
        data['dept_id']
    )

    cursor.execute(query, values)
    connection.commit()

    cursor.close()
    connection.close()

    return jsonify({"message": "Employee Added Successfully"}), 201



# GET ALL EMPLOYEES (READ)

@app.route('/employees', methods=['GET'])
def get_employees():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT e.emp_id, e.emp_name, e.salary, e.dob,
           d.dept_name, d.dept_id
    FROM employee e
    JOIN department d ON e.dept_id = d.dept_id
    """

    cursor.execute(query)
    employees = cursor.fetchall()

    cursor.close()
    connection.close()

    return jsonify(employees)



# GET SINGLE EMPLOYEE 

@app.route('/employees/<int:id>', methods=['GET'])
def get_single_employee(id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT emp_id, emp_name, salary, dob, dept_id
    FROM employee
    WHERE emp_id = %s
    """

    cursor.execute(query, (id,))
    employee = cursor.fetchone()

    cursor.close()
    connection.close()

    if employee:
        return jsonify(employee)
    else:
        return jsonify({"message": "Employee not found"}), 404



# UPDATE EMPLOYEE  

@app.route('/employees/<int:id>', methods=['PUT'])
def update_employee(id):
    data = request.json

    connection = get_db_connection()
    cursor = connection.cursor()

    # Only Salary & Department update 
    query = """
    UPDATE employee
    SET salary = %s,
        dept_id = %s
    WHERE emp_id = %s
    """

    values = (
        data['salary'],
        data['dept_id'],
        id
    )

    cursor.execute(query, values)
    connection.commit()

    cursor.close()
    connection.close()

    return jsonify({"message": "Employee updated successfully"}), 200



# DELETE EMPLOYEE

@app.route('/employees/<int:id>', methods=['DELETE'])
def delete_employee(id):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = "DELETE FROM employee WHERE emp_id = %s"
    cursor.execute(query, (id,))
    connection.commit()

    cursor.close()
    connection.close()

    return jsonify({"message": "Employee deleted successfully"}), 200


if __name__ == '__main__':
    app.run(debug=True)