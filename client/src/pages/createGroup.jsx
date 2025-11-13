import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateGroup.css";

export default function CreateGroup() {
  const [name, setName] = useState("");
  const [users, setUsers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/auth", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        const data = await res.json();
        setUsers(data);
      } catch (err) {
        console.error("❌ Users fetch error:", err);
        setError("Failed to load users");
      }
    };
    fetchUsers();
  }, []);

  const handleSelect = (id) => {
    setSelectedMembers((prev) =>
      prev.includes(id)
        ? prev.filter((m) => m !== id)
        : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (selectedMembers.length === 0) {
      return setError("Select at least one member");
    }

    try {
      const res = await fetch("http://localhost:5000/api/groups", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ name, members: selectedMembers }),
      });

      if (!res.ok) throw new Error("Failed to create group");

      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="create-group-page fade-in">

      <div className="group-box">
        <h1>Create New Group</h1>
        <p className="subtext">Add a group and select members to split expenses easily.</p>

        {error && <p className="error-msg">{error}</p>}

        <form className="group-form" onSubmit={handleSubmit}>
          
          {/* Group Name */}
          <label className="label">Group Name</label>
          <input
            type="text"
            className="input-box"
            placeholder="E.g. Goa Trip, Roommates, Office Lunch"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {/* Members */}
          <label className="label members-label">Select Members</label>

          <div className="user-list">
            {users.length === 0 ? (
              <p>No users found.</p>
            ) : (
              users.map((u) => (
                <label key={u._id} className="user-item">
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(u._id)}
                    onChange={() => handleSelect(u._id)}
                  />
                  <div className="user-info">
                    <span className="user-name">{u.name}</span>
                    <span className="user-email">{u.email}</span>
                  </div>
                </label>
              ))
            )}
          </div>

          {/* Buttons */}
          <div className="buttons">
            <button
              type="button"
              className="btn secondary"
              onClick={() => navigate("/dashboard")}
            >
              ⬅ Back
            </button>

            <button type="submit" className="btn primary">
              Create Group ✅
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}
