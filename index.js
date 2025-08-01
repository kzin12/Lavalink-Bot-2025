require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');


const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.Channel, Partials.Message, Partials.GuildMember, Partials.User],
});

client.process = process; 
client.config = {
    developerName: 'Kazinho',
};


client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);

    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
        console.log(`[Comandos] ✅ O comando ${command.data.name} foi carregado.`);
    } else {
        console.log(`[AVISO] ❌ O comando em ${filePath} está com erro (falta 'data' ou 'execute').`);
    }
}

const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
    } else {
        client.on(event.name, (...args) => event.execute(...args));
    }
}

const token = process.env.DISCORD_TOKEN || process.env.TOKEN;
if (!token) {
    console.error("❌ ERRO: O token do bot não foi encontrado no arquivo .env! Verifique as variáveis DISCORD_TOKEN ou TOKEN.");
} else {
    client.login(token);
}