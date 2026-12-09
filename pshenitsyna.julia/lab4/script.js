// Класс одного канала.
    class Channel {
      constructor(id, name, subscribers = []) {
        this.id = id;
        this.name = name;
        this.subscribers = subscribers;
      }

      // Добавляет подписчика, если такого имени ещё нет.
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

      // Удаляет подписчика по имени.
      removeSubscriber(name) {
        const index = this.subscribers.findIndex(
          subscriber => subscriber.toLowerCase() === name.trim().toLowerCase()
        );

        if (index === -1) return false;

        this.subscribers.splice(index, 1);
        return true;
      }

      // Геттер возвращает текущее количество подписчиков.
      get subscriberCount() {
        return this.subscribers.length;
      }
    }

    // Класс для управления всем массивом каналов.
    class ChannelManager {
      constructor(channels = []) {
        this.channels = channels;
      }

      // Генерирует следующий числовой ID.
      getNextId() {
        return this.channels.length
          ? Math.max(...this.channels.map(channel => channel.id)) + 1
          : 1;
      }

      // Все операции изменения данных выполняются асинхронно.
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
            const index = this.channels.findIndex(channel => channel.id === id);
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
            const channel = this.channels.find(item => item.id === channelId);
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
            const channel = this.channels.find(item => item.id === channelId);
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

      // Группирует каналы по количеству подписчиков.
      groupChannelsBySubscriberCount() {
        return this.channels.reduce((groups, channel) => {
          const count = channel.subscriberCount;
          if (!groups[count]) groups[count] = [];
          groups[count].push(channel.name);
          return groups;
        }, {});
      }

      // Возвращает уникальный список имён всех подписчиков.
      getUniqueSubscribers() {
        return [...new Set(
          this.channels.flatMap(channel => channel.subscribers)
        )];
      }

      // Возвращает каналы, в которых есть заданный подписчик.
      getChannelsBySubscriber(name) {
        return this.channels.filter(channel =>
          channel.subscribers.some(
            subscriber => subscriber.toLowerCase() === name.trim().toLowerCase()
          )
        );
      }

      // Группирует подписчиков: имя подписчика -> массив названий каналов.
      groupSubscribersByChannels() {
        return this.channels.reduce((groups, channel) => {
          channel.subscribers.forEach(subscriber => {
            if (!groups[subscriber]) groups[subscriber] = [];
            groups[subscriber].push(channel.name);
          });
          return groups;
        }, {});
      }

      // Возвращает все каналы с максимальным количеством подписчиков.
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

    // Загружаем сохранённые данные или создаём демонстрационные.
    function loadChannels() {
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

    const manager = new ChannelManager(loadChannels());

    // Сохраняем массив каналов в localStorage.
    function saveChannels() {
      localStorage.setItem("channels", JSON.stringify(manager.channels));
    }

    // Показываем сообщение пользователю.
    function showMessage(text, isError = false) {
      const message = document.getElementById("message");
      message.textContent = text;
      message.style.color = isError ? "#bd4050" : "#304ba9";
    }

    // Создаём карточки каналов и обновляем выпадающие списки.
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
            saveChannels();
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

    // Выводим результаты методов из пункта 4.2.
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
          ? popular.map(channel => `${channel.name} (${channel.subscriberCount})`).join(", ")
          : "пока нет"
      }`;
      output.append(popularParagraph);
    }

    // Обработчик создания канала.
    document.getElementById("channel-form").addEventListener("submit", async event => {
      event.preventDefault();
      const input = document.getElementById("channel-name");

      try {
        await manager.addChannel(input.value);
        saveChannels();
        renderChannels();
        showMessage("Канал успешно добавлен.");
        input.value = "";
      } catch (error) {
        showMessage(error.message, true);
      }
    });

    // Обработчик добавления подписчика.
    document.getElementById("subscriber-form").addEventListener("submit", async event => {
      event.preventDefault();
      const channelId = Number(document.getElementById("add-channel-select").value);
      const nameInput = document.getElementById("subscriber-name");

      try {
        await manager.addSubscriber(channelId, nameInput.value);
        saveChannels();
        renderChannels();
        showMessage("Подписчик успешно добавлен.");
        nameInput.value = "";
      } catch (error) {
        showMessage(error.message, true);
      }
    });

    // Обработчик удаления подписчика.
    document.getElementById("remove-subscriber-form").addEventListener("submit", async event => {
      event.preventDefault();
      const channelId = Number(document.getElementById("remove-channel-select").value);
      const nameInput = document.getElementById("remove-subscriber-name");

      try {
        await manager.removeSubscriber(channelId, nameInput.value);
        saveChannels();
        renderChannels();
        showMessage("Подписчик успешно удалён.");
        nameInput.value = "";
      } catch (error) {
        showMessage(error.message, true);
      }
    });

    // Первоначальное отображение приложения.
    renderChannels();
