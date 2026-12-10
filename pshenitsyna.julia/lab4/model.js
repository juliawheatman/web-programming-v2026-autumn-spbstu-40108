
export class Channel {
  constructor(id, name, subscribers = []) {
    this.id = id;
    this.name = name;
    this.subscribers = subscribers;
  }

  addSubscriber(name) {
    const normalizedName = String(name).trim();

    if (!normalizedName) {
      return false;
    }

    const alreadyExists = this.subscribers.some(
      (subscriber) => subscriber.toLowerCase() === normalizedName.toLowerCase(),
    );

    if (alreadyExists) {
      return false;
    }

    this.subscribers.push(normalizedName);
    return true;
  }

  removeSubscriber(name) {
    const normalizedName = String(name).trim().toLowerCase();
    const index = this.subscribers.findIndex(
      (subscriber) => subscriber.toLowerCase() === normalizedName,
    );

    if (index === -1) {
      return false;
    }

    this.subscribers.splice(index, 1);
    return true;
  }

  get subscriberCount() {
    return this.subscribers.length;
  }
}

// Группировка каналов по количеству подписчиков: количество → массив каналов
export function groupChannelsBySubscriberCount(channels) {
  const groups = new Map();

  channels.forEach((channel) => {
    const count = channel.subscriberCount;

    if (!groups.has(count)) {
      groups.set(count, []);
    }

    groups.get(count).push(channel);
  });

  return groups;
}

// Уникальный список всех подписчиков
export function getUniqueSubscribers(channels) {
  return [...new Set(channels.flatMap((channel) => channel.subscribers))];
}

// Каналы с заданным подписчиком
export function findChannelsBySubscriber(channels, name) {
  const normalizedName = String(name).trim().toLowerCase();

  return channels.filter((channel) =>
    channel.subscribers.some(
      (subscriber) => subscriber.toLowerCase() === normalizedName,
    ),
  );
}

// Подписчик → массив каналов
export function groupSubscribersByChannel(channels) {
  const groups = new Map();

  channels.forEach((channel) => {
    channel.subscribers.forEach((subscriber) => {
      if (!groups.has(subscriber)) {
        groups.set(subscriber, []);
      }

      groups.get(subscriber).push(channel);
    });
  });

  return groups;
}

// Каналы с максимальным количеством подписчиков
export function findLargestChannels(channels) {
  if (channels.length === 0) {
    return [];
  }

  const maxCount = Math.max(
    ...channels.map((channel) => channel.subscriberCount),
  );

  return channels.filter((channel) => channel.subscriberCount === maxCount);
}

const DELAY_MS = 300;

// Выполняет действие асинхронно через Promise + setTimeout
function runAsync(action) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(action());
      } catch (error) {
        reject(error);
      }
    }, DELAY_MS);
  });
}

export class ChannelManager {
  constructor(channels = []) {
    this.channels = channels;
  }

  getNextId() {
    return this.channels.length
      ? Math.max(...this.channels.map((channel) => channel.id)) + 1
      : 1;
  }

  addChannel(name, id) {
    return runAsync(() => {
      const cleanName = String(name).trim();

      if (!cleanName) {
        throw new Error("Введите название канала.");
      }

      const hasId = id !== undefined && id !== null && String(id).trim() !== "";
      const channelId = hasId ? Number(id) : this.getNextId();

      if (!Number.isInteger(channelId) || channelId < 1) {
        throw new Error("ID должен быть положительным целым числом.");
      }

      if (this.channels.some((channel) => channel.id === channelId)) {
        throw new Error("Канал с таким ID уже существует.");
      }

      const nameExists = this.channels.some(
        (channel) => channel.name.toLowerCase() === cleanName.toLowerCase(),
      );

      if (nameExists) {
        throw new Error("Канал с таким названием уже существует.");
      }

      const channel = new Channel(channelId, cleanName);
      this.channels.push(channel);

      return channel;
    });
  }

  removeChannel(id) {
    return runAsync(() => {
      const index = this.channels.findIndex((channel) => channel.id === id);

      if (index === -1) {
        throw new Error("Канал не найден.");
      }

      return this.channels.splice(index, 1)[0];
    });
  }

  addSubscriber(channelId, name) {
    return runAsync(() => {
      const channel = this.channels.find((item) => item.id === channelId);

      if (!channel) {
        throw new Error("Канал не найден.");
      }

      if (!channel.addSubscriber(name)) {
        throw new Error("Подписчик уже есть в канале или имя пустое.");
      }

      return channel;
    });
  }

  removeSubscriber(channelId, name) {
    return runAsync(() => {
      const channel = this.channels.find((item) => item.id === channelId);

      if (!channel) {
        throw new Error("Канал не найден.");
      }

      if (!channel.removeSubscriber(name)) {
        throw new Error("Такой подписчик не найден.");
      }

      return channel;
    });
  }

  groupChannelsBySubscriberCount() {
    return groupChannelsBySubscriberCount(this.channels);
  }

  getUniqueSubscribers() {
    return getUniqueSubscribers(this.channels);
  }

  getChannelsBySubscriber(name) {
    return findChannelsBySubscriber(this.channels, name);
  }

  groupSubscribersByChannels() {
    return groupSubscribersByChannel(this.channels);
  }

  getMostPopularChannels() {
    return findLargestChannels(this.channels);
  }
}

const STORAGE_KEY = "channels";

// Загрузка каналов из localStorage
export function loadChannels() {
  const defaults = [
    new Channel(1, "JavaScript", ["Анна", "Иван", "Мария"]),
    new Channel(2, "Веб-разработка", ["Иван", "Олег"]),
    new Channel(3, "Новости IT", ["Мария", "Олег", "Анна", "Пётр"]),
  ];

  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return defaults;
    }

    return JSON.parse(savedData).map(
      (item) => new Channel(item.id, item.name, item.subscribers),
    );
  } catch {
    return defaults;
  }
}

// Сохранение каналов в localStorage
export function saveChannels(manager) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(manager.channels));
}

// Псевдонимы для совместимости с разными вариантами названий
export const getChannelsBySubscriber = findChannelsBySubscriber;
export const getMostPopularChannels = findLargestChannels;
export const findMostPopularChannels = findLargestChannels;
export const groupSubscribersByChannels = groupSubscribersByChannel;
