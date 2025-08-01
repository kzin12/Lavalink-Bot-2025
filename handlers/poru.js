const { Poru } = require('poru');


const nodes = [
    {
        name: process.env.LAVALINK_NAME || 'MainNode',
        host: process.env.LAVALINK_HOST || 'localhost',
        port: parseInt(process.env.LAVALINK_PORT, 10) || 2333,
        password: process.env.LAVALINK_PASSWORD || 'youshallnotpass',
        secure: process.env.LAVALINK_SECURE === 'true',
    }
];

function initializePoru(client) {
    console.log("[Poru Init] Inicializando o Poru e conectando ao Lavalink...");

    try {
        client.poru = new Poru(client, nodes, {
            defaultPlatform: 'ytsearch', 
            send(guildId, payload) { 
                const guild = client.guilds.cache.get(guildId);
                if (guild) guild.shard.send(payload);
            },
            leaveOnEmpty: false,
            leaveOnEmptyCooldown: 0, 
        });
        console.log("[Poru Init] Instância do Poru criada. Handlers de eventos serão registrados separadamente.");

    } catch (error) {
        console.error("[Poru Init] Falha CRÍTICA ao inicializar o Poru:", error);
    }
}

module.exports = { initializePoru };