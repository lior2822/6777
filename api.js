export async function getPokemon(nameOrId) {
    const id = String(nameOrId).trim().toLowerCase();
    const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(id)}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`לא נמצא פוקימון בשם או מספר: ${nameOrId}`);
    }

    const data = await response.json();
    return {
        name: data.name,
        id: data.id,
        types: data.types.map((item) => item.type.name),
        image: data.sprites.other['official-artwork'].front_default || data.sprites.front_default,
        stats: data.stats.reduce((acc, current) => {
            acc[current.stat.name] = current.base_stat;
            return acc;
        }, {}),
    };
}
