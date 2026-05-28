import { useState, useEffect, useContext, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import api from "../api/axios";

export default function Home() {
  const { isAuthenticated, loading } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  // Memoized to prevent dependency loop warning
  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await api.get("/task/all");
      setTasks(data.tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
    }
  }, [isAuthenticated, fetchTasks]); // Added fetchTasks to dependencies safely

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await api.post("/task/new", { title, description });
      setTitle("");
      setDescription("");
      await fetchTasks();
    } catch (error) {
      alert(error.response?.data?.message || "Could not add task.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleToggleComplete = async (id) => {
    try {
      await api.put(`/task/${id}`);
      fetchTasks();
    } catch (error) {
      console.error("Error updating task status:", error);
      alert("Error updating task status.");
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await api.delete(`/task/${id}`);
      fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("Error deleting task.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" />;

  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      {/* Create Task Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mb-10">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Create New Task</h2>
        <form onSubmit={handleCreateTask} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Task Title"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:outline-none"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            required
            placeholder="Task Description..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:outline-none"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button
            type="submit"
            disabled={submitLoading}
            className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl disabled:bg-indigo-400"
          >
            {submitLoading ? "Adding Task..." : "Add Task"}
          </button>
        </form>
      </div>

      {/* Task Listing */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-slate-200 pb-3">
          <h2 className="text-xl font-bold text-slate-900">Your Tasks</h2>
          <span className="text-xs bg-slate-200 text-slate-700 font-semibold px-2 py-1 rounded">
            {tasks.length}
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-white">
            <p className="font-medium text-lg">No tasks to show</p>
            <p className="text-sm mt-1">Start by adding a task above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task._id}
                className={`flex items-center justify-between p-5 bg-white border rounded-2xl shadow-sm transition hover:shadow-md ${
                  task.isCompleted ? "border-slate-100 bg-slate-50/50" : "border-slate-100"
                }`}
              >
                <div className="flex items-start space-x-4 max-w-[80%]">
                  <input
                    type="checkbox"
                    checked={task.isCompleted}
                    onChange={() => handleToggleComplete(task._id)}
                    className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 mt-1 cursor-pointer"
                  />
                  <div>
                    <h3
                      className={`text-base font-bold ${
                        task.isCompleted ? "line-through text-slate-400" : "text-slate-900"
                      }`}
                    >
                      {task.title}
                    </h3>
                    <p
                      className={`text-sm mt-1 leading-relaxed ${
                        task.isCompleted ? "line-through text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {task.description}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteTask(task._id)}
                  className="text-red-500 hover:text-red-700 font-medium text-sm px-3 py-1 bg-red-50 hover:bg-red-100 rounded-lg"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}