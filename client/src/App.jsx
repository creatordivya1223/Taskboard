import Home from "./pages/Home.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Boards from "./pages/Boards.jsx";
import Board from "./pages/Board.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import {BrowserRouter,Routes,Route} from 'react-router-dom';
function App(){

  return(
    <BrowserRouter>
    <Routes>
    <Route path="/"  element={<Home/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/boards" element={<ProtectedRoute><Boards/></ProtectedRoute>}/>
    <Route path="/boards/:id"  element={<ProtectedRoute><Board/></ProtectedRoute>}/>
    </Routes>
    </BrowserRouter>
  )
}
export default App