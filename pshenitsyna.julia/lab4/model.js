
export class Channel {
    constructor(id, name, subscribers = []) {
        this.id = id;
        this.name = name;
        this.subscribers = subscribers;
    }

    addSubscriber(name) {
        const normalizedName = name.trim();
        if (!normalizedName) return false;

        const alreadyExists = this.subscribers.some(
            subscriber => subscriber.toLowerCase() === normalizedName.toLowerCase()
        );

        if (alreadyExists) return false;

        this.subscribers.push(normalizedName);
        return true;
    }

    removeSubscriber(name) {
        const index = this.subscribers.findIndex(
            subscriber => subscriber.toLowerCase() === name.trim().toLowerCase()
        );

        if (index === -1) return false;

        this.subscribers.splice(index, 1);
        return true;
    }

    get subscriberCount() {
        return this.subscribers.length;
    }
}

export class ChannelManager {
    constructor(channels = []) {
        this.channels = channels;
    }

    getNextId() {
        return this.channels.length
            ? Math.max(...this.channels.map(channel => channel.id)) + 1
            : 1;
    }

    addChannel(name) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const cleanName = name.trim();

                if (!cleanName) {
                    reject(new Error("Введите название канала."));
                    return;
                }

                const channelExists = this.channels.some(
                    channel => channel.name.toLowerCase() === cleanName.toLowerCase()
                );

                if (channelExists) {
                    reject(new Error("Канал с таким названием уже существует."));
                    return;
                }

                const channel = new Channel(this.getNextId(), cleanName);
                this.channels.push(channel);
                resolve(channel);
            }, 300);
        });
    }

    removeChannel(id) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = this.channels.findIndex(
                    channel => channel.id === id
                );

                if (index === -1) {
                    reject(new Error("Канал не найден."));
                    return;
                }

                const removedChannel = this.channels.splice(index, 1)[0];
                resolve(removedChannel);
            }, 300);
        });
    }

    addSubscriber(channelId, name) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const channel = this.channels.find(
                    item => item.id === channelId
                );

                if (!channel) {
                    reject(new Error("Канал не найден."));
                    return;
                }

                if (!channel.addSubscriber(name)) {
                    reject(new Error("Подписчик уже есть в канале или имя пустое."));
                    return;
                }

                resolve(channel);
            }, 300);
        });
    }

    removeSubscriber(channelId, name) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const channel = this.channels.find(
                    item => item.id === channelId
                );

                if (!channel) {
                    reject(new Error("Канал не найден."));
                    return;
                }

                if (!channel.removeSubscriber(name)) {
                    reject(new Error("Такой подписчик не найден."));
                    return;
                }

                resolve(channel);
            }, 300);
        });
    }

    groupChannelsBySubscriberCount() {
        return this.channels.reduce((groups, channel) => {
            const count = channel.subscriberCount;

            if (!groups[count]) groups[count] = [];

            groups[count].push(channel.name);

            return groups;
        }, {});
    }

    getUniqueSubscribers() {
        return [...new Set(
            this.channels.flatMap(channel => channel.subscribers)
        )];
    }

    getChannelsBySubscriber(name) {
        return this.channels.filter(channel =>
            channel.subscribers.some(
                subscriber => subscriber.toLowerCase() === name.trim().toLowerCase()
            )
        );
    }

    groupSubscribersByChannels() {
        return this.channels.reduce((groups, channel) => {
            channel.subscribers.forEach(subscriber => {
                if (!groups[subscriber]) groups[subscriber] = [];

                groups[subscriber].push(channel.name);
            });

            return groups;
        }, {});
    }

    getMostPopularChannels() {
        if (this.channels.length === 0) return [];

        const maxCount = Math.max(
            ...this.channels.map(channel => channel.subscriberCount)
        );

        return this.channels.filter(
            channel => channel.subscriberCount === maxCount
        );
    }
}

// Загрузка каналов из localStorage
export function loadChannels() {
    const savedData = localStorage.getItem("channels");

    if (savedData) {
        const parsedData = JSON.parse(savedData);

        return parsedData.map(
            item => new Channel(item.id, item.name, item.subscribers)
        );
    }

    return [
        new Channel(1, "JavaScript", ["Анна", "Иван", "Мария"]),
        new Channel(2, "Веб-разработка", ["Иван", "Олег"]),
        new Channel(3, "Новости IT", ["Мария", "Олег", "Анна", "Пётр"])
    ];
}

// Сохранение каналов в localStorage
export function saveChannels(manager) {
    localStorage.setItem(
        "channels",
        JSON.stringify(manager.channels)
    );
}
