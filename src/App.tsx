import React from 'react';
import './App.css';
import Header from './components/Header';
import NFTGrid from './components/NFTGrid';
import Footer from './components/Footer';

function App() {
  return (
    <div className="App">
      <Header />
      <NFTGrid />
      <Footer />
    </div>
  );
}

export default App;
