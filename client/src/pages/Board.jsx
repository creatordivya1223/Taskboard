
import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/Navbar.jsx";
import List from "../components/List.jsx";
import api from "../api/axios.js";

function Board() {
  const { id } = useParams();

  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);

  const [title, setTitle] = useState("");

  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const [boardResponse, listsResponse] = await Promise.all([
        api.get(`/api/v1/boards/${id}`),
        api.get(`/api/v1/boards/${id}/lists`),
      ]);

      setError("");
      setBoard(boardResponse.data.board);
      setLists(listsResponse.data.lists);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load board");
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    const fetchBoard = async () => {
      try {
        const [boardResponse, listsResponse] = await Promise.all([
          api.get(`/api/v1/boards/${id}`),
          api.get(`/api/v1/boards/${id}/lists`),
        ]);

        if (!cancelled) {
          setError("");
          setBoard(boardResponse.data.board);
          setLists(listsResponse.data.lists);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load board");
        }
      }
    };

    fetchBoard();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Refresh board and cards after list/card changes
  const refreshBoard = async () => {
    await loadData();
    setRefreshKey((value) => value + 1);
  };

  const handleCreateList = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("List title is required");
      return;
    }

    setError("");

    try {
      await api.post(`/api/v1/boards/${id}/lists`, {
        title: title.trim(),
      });

      setTitle("");

      await refreshBoard();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create list");
    }
  };

  return (
    <div className="board-page">
      <Navbar />

      <Link to="/boards">Back to boards</Link>

      <h2>{board ? board.title : "Loading..."}</h2>

      {error && <p className="error">{error}</p>}

      <div className="lists-container">
        {lists.map((list) => (
          <List
            key={list._id}
            list={list}
            allLists={lists}
            onChange={refreshBoard}
            refreshKey={refreshKey}
          />
        ))}
      </div>

      <form onSubmit={handleCreateList} className="board-form">
        <input
          type="text"
          placeholder="Enter list title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />

        <button type="submit">Add List</button>
      </form>
    </div>
  );
}

export default Board;
