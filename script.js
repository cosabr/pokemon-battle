const form     = document.getElementById('battle-form');
const input1   = document.getElementById('input1');
const input2   = document.getElementById('input2');
const messageEl = document.getElementById('message');
const countEl  = document.getElementById('count');
const logEl    = document.getElementById('log');
const clearBtn = document.getElementById('clear-all');

const API = 'https://pokeapi.co/api/v2/pokemon/';

//tries to get Pokemon, returns the JSON if valid, returns 404/other error if invalid
async function fetchPokemon(name) {
    //https://pokeapi.co/api/v2/pokemon/pikachu(name)
    const res = await fetch(API + encodeURIComponent(name));
    return res.json();
    }

//sum of every "base_stat
function totalStats(pokemon) {
    return pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0);
    }

//Join the type names with commas
function typeList(pokemon) {
    return pokemon.types.map(t => t.type.name).join(', ');
    }

//update the counter text
function updateCount() {
    const n = logEl.children.length;
    countEl.textContent = n + (n === 1 ? ' battle' : ' battles');
    }

//The Pokemon info card

function buildFighter(pokemon, isWinner) {
    const wrap = document.createElement('div');
    wrap.className = 'fighter';

    const img = document.createElement('img');
    img.setAttribute('src', pokemon.sprites.front_default);
    img.setAttribute('alt', pokemon.name);
    wrap.appendChild(img);

    // Create a container for the text
    const info = document.createElement('div');
    info.className = 'fighter-info';

    //Name
    //turns green if winner
    const nameEl = document.createElement('p');
    nameEl.textContent = pokemon.name;
    nameEl.style.fontWeight = 'bold';
    if (isWinner) {
        nameEl.style.color = 'green';
        nameEl.style.fontWeight = 'bold';
    }
    info.appendChild(nameEl);

    const typesEl = document.createElement('p');
    typesEl.textContent = 'Types: ' + typeList(pokemon);
    info.appendChild(typesEl);

    const statsEl = document.createElement('p');
    statsEl.textContent = 'Total stats: ' + totalStats(pokemon);
    info.appendChild(statsEl);

    wrap.appendChild(info); // Append the text container to the fighter
    
    return wrap;
}
//Builds a battle card with two fighters and a result message
function buildBattle(p1, p2) {
    const t1 = totalStats(p1);
    const t2 = totalStats(p2);

    let resultText;
    let winner1 = false;
    let winner2 = false;
    if (t1 > t2) { resultText = `${p1.name} wins!`; winner1 = true; }
    else if (t2 > t1) { resultText = `${p2.name} wins!`; winner2 = true; }
    else { resultText = "It's a tie!"; }

    const battle = document.createElement('div');
    battle.className = 'battle';

    const resultEl = document.createElement('h2');
    resultEl.textContent = resultText;
    battle.appendChild(resultEl);

    const fighters = document.createElement('div');
    fighters.className = 'fighters';
    fighters.appendChild(buildFighter(p1, winner1));
    fighters.appendChild(buildFighter(p2, winner2));
    battle.appendChild(fighters);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => {
        battle.remove();
        updateCount();
    });
    battle.appendChild(removeBtn);

    return battle;
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const raw1 = input1.value;
    const raw2 = input2.value;
    const name1 = raw1.trim().toLowerCase();
    const name2 = raw2.trim().toLowerCase();

    //1. Either input is empty or only spaces
    if (name1 === '' || name2 === '') {
        messageEl.textContent = 'Both Pokemon names are required.';
        return;
    }

    //2. The two names are the same
    if (name1 === name2) {
        messageEl.textContent = 'Please enter two different Pokemon.';
        return;
    }

    //both valid inputs, empty them and send
    input1.value = '';
    input2.value = '';

    let p1 = null;
    let p2 = null;
    let errorType = null;
    let missingName = null;

    try {
        const res1 = await fetch(API + encodeURIComponent(name1));
        // The check is removed here
        p1 = await res1.json();
    } catch (err) {
        errorType = 'network';
    }

    if (!errorType) {
        try {
            const res2 = await fetch(API + encodeURIComponent(name2));
            // The check is removed here
            p2 = await res2.json();
        } catch (err) {
            errorType = 'network';
        }
    }

    // Handle the errors
    if (errorType === 'not-found') {
        messageEl.textContent = `Couldn't find "${missingName}".`;
        return;
    } else if (errorType === 'network') {
        messageEl.textContent = "PokeAPI couldn't be reached.";
        return;
    }

    // Success: clear message and append battle
    messageEl.textContent = '';
    logEl.appendChild(buildBattle(p1, p2));
    updateCount();
});
//Clear All
clearBtn.addEventListener('click', () => {
    //remove every battle
    logEl.innerHTML = '';
    messageEl.textContent = '';
    updateCount();
});