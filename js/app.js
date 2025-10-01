// Play Audio Button
document.getElementById('play-audio').addEventListener('click', () => {
  alert('Play audio feature will go here!');
});

// Save Word Button
document.getElementById('save-word').addEventListener('click', () => {
  const word = document.getElementById('daily-word').innerText;
  const list = document.getElementById('favorites-list');
  const li = document.createElement('li');
  li.textContent = word;
  list.appendChild(li);
});

// Search Button
document.getElementById('search-btn').addEventListener('click', () => {
  const query = document.getElementById('search-input').value;
  alert(`Search feature for "${query}" will go here!`);
});

// Example function to fetch Word of the Day from WordsAPI
async function fetchWordOfTheDay() {
  const options = {
    method: 'GET',
    url: 'https://wordsapiv1.p.rapidapi.com/words/example', // Replace 'example' with random logic later
    headers: {
      'X-RapidAPI-Key': '<YOUR_API_KEY>',
      'X-RapidAPI-Host': 'wordsapiv1.p.rapidapi.com'
    }
  };

  try {
    const response = await axios.request(options);
    const wordData = response.data;
    document.getElementById('daily-word').textContent = `Word of the Day: ${wordData.word}`;
    document.getElementById('definition').textContent = `Definition: ${wordData.results[0].definition}`;
    document.getElementById('example-sentence').textContent = `Example: ${wordData.results[0].examples ? wordData.results[0].examples[0] : ''}`;
    // Audio and image will be added here
  } catch (error) {
    console.error(error);
  }
}

// Call the function on page load
fetchWordOfTheDay();
