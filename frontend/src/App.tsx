//import React from "react";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto bg-white shadow rounded p-6">
        <h1 className="text-2xl font-semibold mb-4">Reachinbox — Onebox</h1>
        <Dashboard />
      </div>
    </div>
  );
}


// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import Inbox from "./pages/Inbox";
// import NotFound from "./pages/NotFound";

// export default function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<Inbox />} />
//         <Route path="*" element={<NotFound />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }
