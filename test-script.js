// Test script to create sample notes
const fetch = require('node-fetch');

const API_BASE = 'http://localhost:3000/api';

async function createSampleNotes() {
  const notes = [
    { title: 'Meeting Notes', content: 'Discuss project timeline and deliverables.' },
    { title: 'Shopping List', content: 'Milk\nBread\nEggs\nButter' },
    { title: 'Code Review', content: 'Review pull request #123\nCheck for security issues\nTest edge cases' }
  ];

  for (const note of notes) {
    try {
      const response = await fetch(`${API_BASE}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note)
      });
      const created = await response.json();
      console.log(`Created note: ${created.title} (ID: ${created.id})`);
    } catch (error) {
      console.error('Error creating note:', error.message);
    }
  }
}

createSampleNotes();