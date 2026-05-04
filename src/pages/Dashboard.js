import axios from "axios";
import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [projectId, setProjectId] = useState("");
  const [userId, setUserId] = useState("");

  const [projectName, setProjectName] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("medium");
  const [assignedTo, setAssignedTo] = useState("");

  const BASE_URL = process.env.REACT_APP_API;

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const navigate = useNavigate();

const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("userId");

  navigate("/");
};


  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const fetchData = async () => {
    try {
      const [taskRes, projectRes, userRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/tasks`, config),
        axios.get(`${BASE_URL}/api/projects`, config),
        axios.get(`${BASE_URL}/api/users`, config)
      ]);

      setTasks(taskRes.data);
      setProjects(projectRes.data);
      setUsers(userRes.data);
    } catch (err) {
      console.log("FETCH ERROR:", err.response?.data || err.message);
      alert("Fetch failed ");
    }
  };

  useEffect(() => {
  if (projects.length > 0 && !projectId) {
    setProjectId(projects[0]._id);
  }
}, [projects, projectId]);

  useEffect(() => {
    if (projects.length > 0 && !projectId) {
      setProjectId(projects[0]._id);
    }
  }, [projects]);

  const createProject = async () => {
    if (!projectName) return alert("Enter project name");

    try {
      await axios.post(
        `${BASE_URL}/api/projects`,
        { name: projectName },
        config
      );

      alert("Project Created ");
      setProjectName("");
      fetchData();
    } catch (err) {
      console.log(err.response?.data);
      alert("Project failed ");
    }
  };

  const addMember = async () => {
    if (!projectId || !userId) return alert("Select Project & User");

    try {
      await axios.post(
        `${BASE_URL}/api/projects/add-member`,
        { projectId, userId },
        config
      );

      alert("Member Added ");
      fetchData();
    } catch (err) {
      console.log(err.response?.data);
      alert("Add member failed ");
    }
  };

  const removeMember = async () => {
    if (!projectId || !userId) return alert("Select Project & User");

    try {
      await axios.post(
        `${BASE_URL}/api/projects/remove-member`,
        { projectId, userId },
        config
      );

      alert("Member Removed ");
      fetchData();
    } catch (err) {
      console.log(err.response?.data);
      alert("Remove failed ");
    }
  };

  const addTask = async () => {
    if (!title || !assignedTo || !projectId)
      return alert("Fill all fields");

    try {
      await axios.post(
        `${BASE_URL}/api/tasks`,
        { title, description, dueDate, priority, assignedTo, projectId },
        config
      );

      alert("Task Created ");

      setTitle("");
      setDescription("");
      setDueDate("");
      setAssignedTo("");

      fetchData();
    } catch (err) {
      console.log(err.response?.data);
      alert("Task failed ");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `${BASE_URL}/api/tasks/${id}`,
        { status },
        config
      );
      fetchData();
    } catch (err) {
      console.log(err.response?.data);
      alert("Update failed ");
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${BASE_URL}/api/tasks/${id}`, config);
      alert("Task Deleted ");
      fetchData();
    } catch (err) {
      console.log(err.response?.data);
      alert("Delete failed ");
    }
  };

  const filteredTasks = tasks;
  const total = filteredTasks.length;
  const todo = filteredTasks.filter(t => t.status === "todo").length;
  const progress = filteredTasks.filter(t => t.status === "in-progress").length;
  const done = filteredTasks.filter(t => t.status === "done").length;

  return (
    <div className="min-h-screen bg-gray-100 flex">

      <div className="w-64 bg-white border-r p-5">
        <h2 className="text-xl font-bold mb-6">Task Manager</h2>
        <p className="text-sm text-gray-500">Role: {role}</p>
         <button
  onClick={handleLogout}
   className="mt-auto w-28 mx-auto border border-gray-200 bg-gray-50 text-gray-700 font-medium py-2 rounded-md text-sm hover:bg-gray-100 transition"
>
  Logout
</button>
        
      </div>

      <div className="flex-1 p-6">

        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
        

        <div className="grid grid-cols-4 gap-4 mb-6">
          {[["Total", total], ["Todo", todo], ["Progress", progress], ["Done", done]]
            .map(([l, v]) => (
              <div key={l} className="bg-white p-4 rounded shadow">
                <p>{l}</p>
                <h2 className="text-xl font-bold">{v}</h2>
              </div>
            ))}
        </div>

        {role === "admin" && (
          <>
            <div className="bg-white p-4 mb-4 rounded shadow">
              <input
                className="border p-2 w-full mb-2"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Project name"
              />
              <button onClick={createProject} className="border border-gray-300 bg-gray-50 text-gray-800 px-5 py-2.5 rounded-md text-sm font-medium hover:bg-gray-100 transition">
                Create Project
              </button>
            </div>

            <div className="bg-white p-4 mb-4 rounded shadow">
              <select onChange={(e) => setProjectId(e.target.value)} className="border p-2 w-full mb-2">
                <option value="">Select Project</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>

              <select onChange={(e) => setUserId(e.target.value)} className="border p-2 w-full mb-2">
                <option value="">Select User</option>
                {users.map(u => (
                  <option key={u._id} value={u._id}>{u.email}</option>
                ))}
              </select>

              <button onClick={addMember} className="border border-gray-300 bg-gray-50 text-gray-800 px-4 py-2 rounded-md text-sm font-medium mr-2 hover:bg-gray-100 transition">
                Add
              </button>
              <button onClick={removeMember} className="border border-gray-300 bg-gray-50 text-gray-800 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition">
                Remove
              </button>
            </div>

            <div className="bg-white p-4 mb-4 rounded shadow">
              <input className="border p-2 w-full mb-2" placeholder="Title"
                onChange={(e) => setTitle(e.target.value)} />

              <input className="border p-2 w-full mb-2" placeholder="Description"
                onChange={(e) => setDescription(e.target.value)} />

              <input type="date" className="border p-2 w-full mb-2"
                onChange={(e) => setDueDate(e.target.value)} />

              <select className="border p-2 w-full mb-2"
                onChange={(e) => setPriority(e.target.value)}>
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
              </select>

              <select className="border p-2 w-full mb-2"
                onChange={(e) => setAssignedTo(e.target.value)}>
                <option value="">Assign User</option>
                {users.map(u => (
                  <option key={u._id} value={u._id}>{u.email}</option>
                ))}
              </select>

              <button onClick={addTask} className="border border-gray-300 bg-gray-50 text-gray-800 px-5 py-2.5 rounded-md text-sm font-medium hover:bg-gray-100 transition">
                Create Task
              </button>
            </div>
          </>
        )}
        <div className="bg-white p-4 rounded shadow">
          <h3 className="mb-3 font-bold">Tasks</h3>


{role === "admin" ? (
  <p className="text-sm text-green-600 mb-2">
    Admin Dashboard
  </p>
) : (
  <p className="text-sm text-blue-600 mb-2">
    Member Dashboard
  </p>
)}

         {filteredTasks.map(t => (
  <div key={t._id} className="flex justify-between border-b py-2">

    <div>
      <p className="font-medium">{t.title}</p>

      <p className="text-sm text-gray-500">
        Status: {t.status}
      </p>

      <p className="text-sm text-gray-500">
       Assigned: {t.assignedTo?.email}
      </p>
    </div>

    <div className="flex gap-1.5">

  <button
    title="Todo"
    onClick={() => updateStatus(t._id, "todo")}
    className={`px-2 py-1 text-xs border rounded transition
      ${t.status === "todo"
        ? "border-gray-500 text-gray-900 bg-gray-100"
        : "border-gray-300 text-gray-600 hover:bg-gray-50"
      }`}
  >
    T
  </button>

  <button
    title="In Progress"
    onClick={() => updateStatus(t._id, "in-progress")}
    className={`px-2 py-1 text-xs border rounded transition
      ${t.status === "in-progress"
        ? "border-gray-500 text-gray-900 bg-gray-100"
        : "border-gray-300 text-gray-600 hover:bg-gray-50"
      }`}
  >
    P
  </button>

  <button
    title="Done"
    onClick={() => updateStatus(t._id, "done")}
    className={`px-2 py-1 text-xs border rounded transition
      ${t.status === "done"
        ? "border-gray-500 text-gray-900 bg-gray-100"
        : "border-gray-300 text-gray-600 hover:bg-gray-50"
      }`}
  >
    D
  </button>

  {role === "admin" && (
    <button
      title="Delete Task"
      onClick={() => deleteTask(t._id)}
      className="px-2 py-1 text-xs border border-gray-300 rounded text-gray-600 hover:bg-red-50 hover:text-red-600 transition"
    >
      Delete
    </button>
  )}

</div>

  </div>
))}

              
        </div>

      </div>
    </div>
  );
}

export default Dashboard;