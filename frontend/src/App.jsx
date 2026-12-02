import {Routes, Route} from "react-router-dom";
import Main from "@/pages/Main/Main.jsx";
import NotFound from "@/pages/NotFound/NotFound.jsx";
import ChatRoom from "@/pages/ChatRoom/ChatRoom.jsx";


function App(){
  return (
      <div className="App">
        <Routes>
            <Route path={"/"} element={<Main />} />
            <Route path={"/rooms/:roomName/:username"} element={<ChatRoom />} />
            <Route path={"*"} element={<NotFound />} />
        </Routes>
      </div>
  )
}

export default App;