
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import api from "../api/axios.js";

function Boards() {
  const [boards, setBoards] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadBoards = async () => {
    try {
      setError("");

      const response = await api.get("/api/v1/boards");
      setBoards(response.data.boards);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load boards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchBoards = async () => {
      try {
        const response = await api.get("/api/v1/boards");
        if (!cancelled) {
          setError("");
          setBoards(response.data.boards);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load boards");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchBoards();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Board title is required");
      return;
    }

    setError("");

    try {
      await api.post("/api/v1/boards", {
        title,
        description,
      });

      setTitle("");
      setDescription("");

      await loadBoards();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create board");
    }
  };

  const handleDelete = async (boardId) => {
    const sure = window.confirm(
      "Delete this board with all its lists and cards?"
    );

    if (!sure) return;

    setError("");

    try {
      await api.delete(`/api/v1/boards/${boardId}`);
      await loadBoards();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete board");
    }
  };

  return (
    <>
      <Navbar />

      <div className="container">
        <h2>My Boards</h2>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleCreate} className="board-form">
          <input
            type="text"
            placeholder="Enter board title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <input
            type="text"
            placeholder="Enter board description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          <button type="submit">Create Board</button>
        </form>

        {loading ? (
          <p>Loading boards...</p>
        ) : boards.length === 0 ? (
          <p>No boards yet. Create your first board!</p>
        ) : (
          <div className="Board-grid">
            {boards.map((board) => (
              <div key={board._id} className="content">
                <Link to={`/boards/${board._id}`}>
                  <h3>{board.title}</h3>
                  <p>{board.description}</p>
                </Link>

                <button onClick={() => handleDelete(board._id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default Boards;
