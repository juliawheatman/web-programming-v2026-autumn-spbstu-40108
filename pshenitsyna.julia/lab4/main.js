
import {
    ChannelManager,
    loadChannels,
    saveChannels
} from "./model.js";

// Создаём менеджер каналов
const manager = new ChannelManager(loadChannels());

// Вывод сообщения пользователю
function showMessage(text, isError = false) {
    const message = document.getElementById("message");

    message.textContent = text;
    message.style.color = isError ? "#bd4050" : "#304ba9";
}

// Отображение карточек каналов
function renderChannels() {
    const list = document.getElementById("channel-list");
    const addSelect = document.getElementById("add-channel-select");
    const removeSelect = document.getElementById("remove-channel-select");

    list.innerHTML = "";
    addSelect.innerHTML = "";
    removeSelect.innerHTML = "";

    manager.channels.forEach(channel => {
        const card = document.createElement("article");
        card.className = "channel-card";

        const title = document.createElement("h3");
        title.textContent = channel.name;

        const count = document.createElement("p");
        count.textContent = `Количество подписчиков: ${channel.subscriberCount}`;

        const subtitle = document.createElement("p");
        subtitle.textContent = "Подписчики:";

        const subscriberList = document.createElement("ul");
        subscriberList.className = "subscriber-list";

        if (channel.subscribers.length === 0) {
            const emptyItem = document.createElement("li");
            emptyItem.textContent = "Пока нет подписчиков";
            subscriberList.append(emptyItem);
        } else {
            channel.subscribers.forEach(name => {
                const item = document.createElement("li");
                item.textContent = name;
                subscriberList.append(item);
            });
        }

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete";
        deleteButton.textContent = "Удалить канал";

        deleteButton.addEventListener("click", async () => {
            try {
                await manager.removeChannel(channel.id);

                saveChannels(manager);
                renderChannels();

                showMessage(`Канал «${channel.name}» удалён.`);
            } catch (error) {
                showMessage(error.message, true);
            }
        });

        card.append(title, count, subtitle, subscriberList, deleteButton);
        list.append(card);

        const addOption = document.createElement("option");
        addOption.value = channel.id;
        addOption.textContent = channel.name;
        addSelect.append(addOption);

        const removeOption = document.createElement("option");
        removeOption.value = channel.id;
        removeOption.textContent = channel.name;
        removeSelect.append(removeOption);
    });

    if (manager.channels.length === 0) {
        list.textContent = "Каналов пока нет. Создайте первый канал.";
    }

    renderStatistics();
}

// Отображение статистики
function renderStatistics() {
    const output = document.getElementById("statistics");

    const groups = manager.groupChannelsBySubscriberCount();
    const unique = manager.getUniqueSubscribers();
    const subscriberGroups = manager.groupSubscribersByChannels();
    const popular = manager.getMostPopularChannels();

    output.innerHTML = "";

    const groupTitle = document.createElement("h3");
    groupTitle.textContent = "Каналы по количеству подписчиков";
    output.append(groupTitle);

    Object.entries(groups).forEach(([count, names]) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = `${count} подписчиков: ${names.join(", ")}`;
        output.append(paragraph);
    });

    const uniqueParagraph = document.createElement("p");
    uniqueParagraph.textContent = `Уникальные подписчики: ${
        unique.length ? unique.join(", ") : "пока нет"
    }`;

    output.append(uniqueParagraph);

    const subscribersTitle = document.createElement("h3");
    subscribersTitle.textContent = "Подписчики и их каналы";
    output.append(subscribersTitle);

    Object.entries(subscriberGroups).forEach(([name, channels]) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = `${name}: ${channels.join(", ")}`;
        output.append(paragraph);
    });

    const popularParagraph = document.createElement("p");

    popularParagraph.textContent = `Каналы с максимальным количеством подписчиков: ${
        popular.length
            ? popular.map(channel =>
                `${channel.name} (${channel.subscriberCount})`
            ).join(", ")
            : "пока нет"
    }`;

    output.append(popularParagraph);
}

// Создание канала
document.getElementById("channel-form").addEventListener("submit", async event => {
    event.preventDefault();

    const input = document.getElementById("channel-name");

    try {
        await manager.addChannel(input.value);

        saveChannels(manager);
        renderChannels();

        showMessage("Канал успешно добавлен.");

        input.value = "";
    } catch (error) {
        showMessage(error.message, true);
    }
});

// Добавление подписчика
document.getElementById("subscriber-form").addEventListener("submit", async event => {
    event.preventDefault();

    const channelId = Number(
        document.getElementById("add-channel-select").value
    );

    const nameInput = document.getElementById("subscriber-name");

    try {
        await manager.addSubscriber(channelId, nameInput.value);

        saveChannels(manager);
        renderChannels();

        showMessage("Подписчик успешно добавлен.");

        nameInput.value = "";
    } catch (error) {
        showMessage(error.message, true);
    }
});

// Удаление подписчика
document.getElementById("remove-subscriber-form").addEventListener("submit", async event => {
    event.preventDefault();

    const channelId = Number(
        document.getElementById("remove-channel-select").value
    );

    const nameInput = document.getElementById("remove-subscriber-name");

    try {
        await manager.removeSubscriber(channelId, nameInput.value);

        saveChannels(manager);
        renderChannels();

        showMessage("Подписчик успешно удалён.");

        nameInput.value = "";
    } catch (error) {
        showMessage(error.message, true);
    }
});

// Первоначальное отображение
renderChannels();
