const express = require('express');
const path = require('path');

module.exports = function(app) {
  // Serve static files from client directory
  app.use(express.static(path.join(__dirname, '../client')));
  
  // Serve the main page
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
  });
};