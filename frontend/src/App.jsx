
import React, { Fragment, useState } from 'react';
import InputTodo from "./components/InputTodo";
import ListTodos from "./components/ListTodo";

function App() {
  const [refreshSignal, setRefreshSignal] = useState(0);

  return (
    <Fragment>
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-indigo-900 via-purple-900 to-slate-900 px-4 text-white">
        <div className="max-w-5xl w-full flex flex-col md:flex-row items-center gap-10 md:gap-16">
          <div className="w-full md:w-1/2 bg-white text-slate-900 rounded-3xl shadow-2xl p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">To-Do List</h1>
              <span className="text-2xl" role="img" aria-label="notebook">
                📒
              </span>
            </div>
            <div className="space-y-4">
              <InputTodo onTodoAdded={() => setRefreshSignal((v) => v + 1)} />
              <ListTodos refreshSignal={refreshSignal} />
            </div>
          </div>

          <div className="w-full md:w-1/2 text-center md:text-left space-y-4">
            <p className="uppercase tracking-[0.2em] text-sm text-slate-300">Build</p>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Build
              <span className="block text-orange-400">To-Do List</span>
              <span className="block text-slate-100 text-2xl md:text-3xl mt-3">with JavaScript</span>
            </h2>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default App;
