const mineflayer = require('mineflayer');

function createBot() {
    const bot = mineflayer.createBot({
        host: '1Ilusion.aternos.me', // IP de tu servidor
        port: 12840,                 // Puerto de tu servidor
        username: 'Bot_24_7',        // Sin "/" porque Minecraft no lo permite en nombres
        version: '1.21.4'            // Versión fija para evitar el error "No data available for version 26.3"
    });

    let afkInterval = null;

    bot.on('spawn', () => {
        console.log('[NPC] El bot ha aparecido correctamente en el mapa.');
        // Si tu servidor requiere contraseña con AuthMe/nLogin:
        setTimeout(() => bot.chat('/login Bot_AFK'), 4000);
    });

    bot.on('login', () => {
        console.log('[NPC] Conexión establecida con el servidor de Minecraft.');
    });

    // Rutina automatizada del NPC: Buscar cofre, interactuar, cerrar y saltar (Cada 45 segundos)
    afkInterval = setInterval(async () => {
        if (!bot || !bot.entity) return;

        try {
            const chestBlock = bot.findBlock({
                matching: bot.registry.blocksByName.chest.id,
                maxDistance: 5
            });

            if (chestBlock) {
                console.log('[NPC] Interactuando con el contenedor cercano...');
                const chest = await bot.openChest(chestBlock);
                console.log('[NPC] Contenedor abierto.');
                
                await new Promise(resolve => setTimeout(resolve, 2000));
                
                chest.close();
                console.log('[NPC] Contenedor cerrado.');
            } else {
                console.log('[NPC] Aviso: No se detectó ningún contenedor válido cerca.');
            }

            // Salto Anti-AFK
            await new Promise(resolve => setTimeout(resolve, 1000));
            bot.setControlState('jump', true);
            setTimeout(() => bot.setControlState('jump', false), 500);
            console.log('[NPC] Acción anti-inactividad completada con éxito.');

        } catch (err) {
            console.log(`[NPC] Error en el ciclo de ejecución: ${err.message}`);
        }
    }, 45000);

    // Sistema de auto-reconexión segura
    bot.on('end', (reason) => {
        if (afkInterval) clearInterval(afkInterval);
        console.log(`[NPC] Conexión finalizada por: ${reason}. Reintentando en 25 segundos...`);
        setTimeout(createBot, 25000);
    });

    bot.on('error', (err) => console.log(`[NPC] Error crítico de red detectado: ${err}`));
}

createBot();
