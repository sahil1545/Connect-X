import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Feed from "./pages/Feed";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import UserSearch from "./components/UserSearch";
import PrivateRoute from "./components/PrivateRoutes";
import Layout from "./components/Layout";
import Chat from "./pages/Chat";
import ChatList from "./pages/ChatList";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout>
                <Feed />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/discover"
          element={
            <PrivateRoute>
              <Layout>
                <UserSearch />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/profile/:id"
          element={
            <PrivateRoute>
              <Layout>
                <Profile />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/edit-profile"
          element={
            <PrivateRoute>
              <Layout>
                <EditProfile />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
  path="/chats"
  element={
    <PrivateRoute>
      <Layout>
        <ChatList />
      </Layout>
    </PrivateRoute>
  }
/>

<Route
  path="/chats/:id"
  element={
    <PrivateRoute>
      <Layout>
        <Chat />
      </Layout>
    </PrivateRoute>
  }
/>


        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
