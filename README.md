# MORAL KOMBAT

**COGITO, ERGO K.O.**

[Pojedynek filozofów](https://maksymilian-majer.github.io/advent-of-slop-12-philosophers-fighting/) na [12. dzień Advent of AI Slop](https://advent-of-slop.quesma.com/day/12/). Gra działa po polsku i angielsku.

Wybierz jednego z sześciu filozofów myszą, dotykiem lub strzałkami. W trybie **Solo** walczysz z komputerem. W trybie **Dla dwóch** utwórz pokój, skopiuj link i wyślij go znajomemu. Po dołączeniu oboje wybierzcie postacie i potwierdźcie gotowość.

Po odliczaniu wprowadź sześć znaków od lewej do prawej. Użyj strzałek, **Z** i **X** lub przycisków na ekranie. Pomyłka blokuje ruch na 0,35 s. Kto pierwszy ukończy kombinację, wygrywa pojedynek. Na ekranie pojawia się wtedy okrzyk **FATALIZM!** lub **FATALISM!** w wersji angielskiej. Po walce możecie zagrać rewanż.

## Gra online

[PeerJS](https://peerjs.com/) i publiczny [PeerServer](https://peerjs.com/server/getting-started) pomagają przeglądarkom nawiązać połączenie WebRTC. Gospodarz musi pozostawić kartę otwartą. Niedostępność usługi lub ograniczenia sieci mogą uniemożliwić połączenie. Każda przeglądarka mierzy czas od sygnału startu. Gra porównuje czasy z dokładnością do milisekundy, bez niezależnej weryfikacji na serwerze.

## Uruchomienie

```sh
pnpm install
pnpm dev
pnpm build
```

Ostatnie polecenie sprawdza typy i buduje stronę w katalogu `dist/`.

## Jak powstała gra

Gra korzysta z [szablonu Quesmy](https://github.com/QuesmaOrg/advent-of-slop-template). Portrety i panoramę Krakowa wygenerowano za pomocą [OpenAI Image Generation](https://openai.com/index/image-generation-api/). Postacie na arenie i efekty rysuje kod TypeScript w Canvas 2D. Muzykę i dźwięki generuje Web Audio. Krój [Jersey 10](https://fonts.google.com/specimen/Jersey+10) udostępniono na [licencji OFL](./public/fonts/OFL.txt).

Grę przygotował Codex z modelem GPT-6.3 Astra i subagentami tego samego modelu. W chwili pisania README trzy sesje implementacyjne zużyły łącznie około 6,01 mln tokenów, w tym 5,79 mln tokenów wejścia z pamięci podręcznej i 44 tys. tokenów wyjścia.
