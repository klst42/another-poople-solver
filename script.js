//logic from https://www.peterlicari.com/posts/solving_poople_26/ 

let graph = new Map()
let poop_distance = {}
let visited = new Set()

async function load_words() {
    const response = await fetch("./4_letter_words.txt")

    if (!response.ok) {
        throw new Error("could not load word list.");
    }

    const text = await response.text();

    return text
        .split(/\r?\n/)
        .map(word => word.trim().toUpperCase())
        .filter(word => /^[A-Z]{4}$/.test(word));

}

function check_adjacency(words) {   
    const buckets = new Map()

    for (const word of words) {
        for (let i = 0; i < 4; i++) {
            const pattern = word.slice(0, i) + "*" + word.slice(i+1);
            if (!buckets.has(pattern)) buckets.set(pattern, []);
            buckets.get(pattern).push(word);
        }
    }

    const graph = new Map()
    
    for (const group of buckets.values()) {
        if (group.length > 1) {
            for (const word of group) {
                if (!graph.has(word)) {
                    graph.set(word, new Set())


                } 
                const neighbours = graph.get(word)
                
                for (const otherWord of group) {
                    if (otherWord !== word) {
                        neighbours.add(otherWord)
                    }
                }

            }
        }
    }

    return graph
}

function calc_distances(current_level_words, current_distance) {
    let current_level_children = []
    let current_level_adjacency_dict = new Map()

    for (word of current_level_words){
        current_level_children.push(...graph.get(word));
        current_level_adjacency_dict.set(word, graph.get(word));
    }

    const all_unique_children = [...new Set(current_level_children)]
    const unvisited = all_unique_children.filter(item => !visited.has(item))

    if (unvisited.length === 0) {
        return
    }

    for (item of unvisited) {
        visited.add(item)
        poop_distance[item].distance = current_distance

        for (const [key, value] of current_level_adjacency_dict) {
            if (value.has(item)) {
                poop_distance[item].previous.push(key)    
            }
        }


    }

    calc_distances(unvisited, current_distance +1)
} 

function find_optimal_path(word) {
    const word_list = []
    if (!Object.hasOwn(poop_distance, word) || poop_distance[word].distance == null) {
        console.log("No path found.")
        return
    }

    let past_word = word

    while (past_word !== "POOP") {
        word_list.push(past_word)
        past_word = poop_distance[past_word].previous[Math.floor(Math.random()*poop_distance[past_word].previous.length)]
    }

    word_list.push("POOP")
    return {
        path: word_list,
        distance: poop_distance[word].distance
    }
}

async function initialise() {
    const words = await load_words()
    visited = new Set(["POOP"])
    poop_distance = Object.fromEntries(
    words.map(w => [w, {distance: null, previous: []}])
    )

poop_distance["POOP"] = {distance: 0, previous: []}


    if (!words.includes("POOP")) {
        words.push("POOP")

    }

    graph = check_adjacency(words);
    calc_distances(["POOP"], 1)

    document.getElementById("status").textContent =
        "enter a 4-letter word";

    document.getElementById("findButton").disabled = false;
}

function solve() {
    const input = document.getElementById("wordInput").value.trim().toUpperCase()

    const result = document.getElementById("result")

    if (!/^[A-Z]{4}$/.test(input)) {
        result.textContent = "please enter a valid 4-letter word."
        return
    }

    const answer = find_optimal_path(input)

    if (!answer) {
        result.textContent = "no valid path found to " + input + "."
        return
    }

    result.innerHTML = `
        <h2>${answer.distance} guesses</h2>
        <p>${answer.path.join(" → ")}</p>
    `;


}

document
    .getElementById("findButton")
    .addEventListener("click", solve);

document
    .getElementById("wordInput")
    .addEventListener("keydown", event => {
        if (event.key === "Enter") solve();
    });

initialise().catch(error => {
    document.getElementById("status").textContent =
        "Error loading solver: " + error.message;
});


