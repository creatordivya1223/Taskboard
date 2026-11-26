import { useState } from "react";
import api from "../api/axios.js";

function Card({ card, allLists, onChange, onMoved }) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);
  const [priority, setPriority] = useState(card.priority || "medium");
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");

  const currentListId = String(card.list?._id || card.list);

  const startEditing = () => {
    setTitle(card.title);
    setDescription(card.description);
    setPriority(card.priority || "medium");
    setError("");
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !description.trim()) {
      setError("Title and description are required");
      return;
    }

    setError("");

    try {
      await api.patch(`/api/v1/cards/${card._id}`, {
        title,
        description,
        priority,
      });

      setIsEditing(false);
      await onChange();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update card");
    }
  };

  const handleDelete = async () => {
    const sure = window.confirm("Do you want to delete this card?");

    if (!sure) return;

    setError("");

    try {
      await api.delete(`/api/v1/cards/${card._id}`);
      await onChange();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete card");
    }
  };

 
const handleMove = async (e) => {
  const newListId = e.target.value;

  if (newListId === currentListId) {
    return;
  }

  setError("");

  try {
    await api.patch(`/api/v1/cards/${card._id}/move`, {
      listId: newListId,
    });

    await onMoved();
  } catch (err) {
    setError(
      err.response?.data?.message || "Could not move card"
    );
  }
};

  if (isEditing) {
    return (
      <div className="task-card">
        <input
          type="text"
          value={title}
          placeholder="Card title"
          onChange={(event) => setTitle(event.target.value)}
        />

        <input
          type="text"
          value={description}
          placeholder="Card description"
          onChange={(event) => setDescription(event.target.value)}
        />

        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        {error && <p className="error">{error}</p>}

        <button onClick={handleSave}>Save</button>

        <button onClick={() => setIsEditing(false)}>Cancel</button>
      </div>
    );
  }

  return (
    <div className="task-card">
      <h2>{card.title}</h2>

      <p>{card.description}</p>
      <span className={`priority priority-${card.priority}`}>
        {card.priority}
      </span>

      <select value={currentListId} onChange={handleMove}>
        {allLists.map((list) => (
          <option key={list._id} value={list._id}>
            {list.title}
          </option>
        ))}
      </select>

      {error && <p className="error">{error}</p>}

      <div className="card-actions">
        <button onClick={startEditing}>Edit</button>

        <button className="delete-btn" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}

export default Card;
