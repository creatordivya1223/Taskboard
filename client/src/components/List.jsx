
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios.js";
import Card from "./Card.jsx";

function List({ list, allLists, onChange, refreshKey }) {
  const [cards, setCards] = useState([]);
  const [cardTitle, setCardTitle] = useState("");
  const [cardDescription, setCardDescription] = useState("");
  const [listTitle, setListTitle] = useState(list.title);

  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");

  const loadCards = useCallback(async () => {
    try {
      const response = await api.get(`/api/v1/lists/${list._id}/cards`);
      setCards(response.data.cards);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load cards");
    }
  }, [list._id]);

  // Reload cards when the list or board refreshes
  useEffect(() => {
    let cancelled = false;

    const fetchCards = async () => {
      try {
        const response = await api.get(`/api/v1/lists/${list._id}/cards`);
        if (!cancelled) {
          setCards(response.data.cards);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load cards");
        }
      }
    };

    fetchCards();
    return () => {
      cancelled = true;
    };
  }, [list._id, refreshKey]);

  const handleCreateCard = async (event) => {
    event.preventDefault();
    setError("");

    if (!cardTitle.trim() || !cardDescription.trim()) {
      setError("Card title and description are required");
      return;
    }

    try {
      await api.post(`/api/v1/lists/${list._id}/cards`, {
        title: cardTitle.trim(),
        description: cardDescription.trim(),
      });

      setCardTitle("");
      setCardDescription("");

      await loadCards();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create card");
    }
  };

  const handleSaveList = async () => {
    if (!listTitle.trim()) {
      setError("List title is required");
      return;
    }

    setError("");

    try {
      await api.patch(`/api/v1/lists/${list._id}`, {
        title: listTitle.trim(),
      });

      setIsEditing(false);
      await onChange();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update list");
    }
  };

  const handleDeleteList = async () => {
    const listId = list._id;

    const sure = window.confirm(
      `Delete "${list.title}" with all its cards?`
    );

    if (!sure) return;

    try {
      await api.delete(`/api/v1/lists/${listId}`);
      await onChange();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete list");
    }
  };

  const startEditingList = () => {
    setListTitle(list.title);
    setError("");
    setIsEditing(true);
  };

  return (
    <div className="list-container">
      <div className="list-header">
        {isEditing ? (
          <>
            <input
              type="text"
              value={listTitle}
              onChange={(event) => setListTitle(event.target.value)}
              placeholder="List title"
            />

            <button onClick={handleSaveList}>Save</button>

            <button onClick={() => setIsEditing(false)}>Cancel</button>
          </>
        ) : (
          <>
            <h3>{list.title}</h3>

            <div>
              <button onClick={startEditingList}>Edit</button>

              <button onClick={handleDeleteList}>Delete</button>
            </div>
          </>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="cards-container">
        {cards.map((card) => (
          <Card
            key={card._id}
            card={card}
            allLists={allLists}
            onChange={loadCards}
            onMoved={onChange}
          />
        ))}
      </div>

      <form onSubmit={handleCreateCard}>
        <input
          type="text"
          placeholder="Enter card title"
          value={cardTitle}
          onChange={(event) => setCardTitle(event.target.value)}
        />

        <input
          type="text"
          placeholder="Enter card description"
          value={cardDescription}
          onChange={(event) =>
            setCardDescription(event.target.value)
          }
        />

        <button type="submit">Add Card</button>
      </form>
    </div>
  );
}

export default List;
