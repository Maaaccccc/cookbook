import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import RecipeView from "./pages/RecipeView";
import RecipeForm from "./pages/RecipeForm";
import Cook from "./pages/Cook";
import Shopping from "./pages/Shopping";
import Pantry from "./pages/Pantry";
import Prices from "./pages/Prices";
import Menu from "./Menu";
import Pair from "./Pair";
import { AUTH_EVENT, getToken } from "./auth";
import { BackLink } from "./ui";

export default function App() {
  const [menu, setMenu] = useState(false);
  const [paired, setPaired] = useState(!!getToken());
  useEffect(() => {
    const lost = () => setPaired(false); // the API said 401: token missing or revoked
    window.addEventListener(AUTH_EVENT, lost);
    return () => window.removeEventListener(AUTH_EVENT, lost);
  }, []);
  const { pathname } = useLocation();
  const edit = pathname.match(/^\/recipe\/(\d+)\/edit$/);
  const back = pathname === "/" ? null : edit ? `/recipe/${edit[1]}` : "/";

  if (!paired) return <Pair onDone={() => setPaired(true)} />;

  return (
    <>
      <header className="top">
        <div className="topl">
          <button className="iconbtn" onClick={() => setMenu(true)} aria-label="Open menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <Link to="/" className="brand">My Cookbook</Link>
        </div>
        {back && <BackLink to={back} />}
      </header>
      <Menu open={menu} onClose={() => setMenu(false)} />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/new" element={<RecipeForm />} />
          <Route path="/shopping" element={<Shopping />} />
          <Route path="/pantry" element={<Pantry />} />
          <Route path="/prices" element={<Prices />} />
          <Route path="/recipe/:id" element={<RecipeView />} />
          <Route path="/recipe/:id/edit" element={<RecipeForm />} />
          <Route path="/recipe/:id/cook" element={<Cook />} />
        </Routes>
      </main>
    </>
  );
}
