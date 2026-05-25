# React Q&A App

Non essendo iscritto al corso `Applicazioni Web I (ed. 2026)` del corso di Laurea Magistrale in Ingegneria Informatica del Politecnico di Torino, non ho partecipato ai laboratori così come mi è precluso l'esame.
Ho deciso pertanto di sviluppare ed ultimare il progetto oggetto di studio durante le lezioni dell'A.A. in corso.

Rispetto alla versione in aula sono state fatte le seguenti modifiche e/o aggiunte:

* Aggiunto il footer, presente nel primo template ma non implementato durante lo svolgimento, comprensivo di stile (anche personalizzato) per renderlo ancorato alla parte bassa della pagina il cui corpo può allungarsi secondo necessità;

* Impostata la modalità chiara/scura usando context sull'intera applicazione;
Si è provveduto, ove necessario, ad usare varianti e classi bootstrap opportune per adattare i vari componenti al tema chiaro e scuro;

* Si sono risistemati i pulsanti sulla _navbar_ in modo da avere il pulsante di login/logout e il selettore chiaro/scuro (in questo ordine) sulla destra e non avendo il selettore al centro e il pulsante a destra. Un minimo di presenza grafica non guasta;

* E' stata implementata la chiusura automatica dell'alert di login dopo un prefissato tempo, rimanendo sempre possibile la chiusura manuale;

* E' stato implementato il metodo per eliminare una risposta, prevedendo anche un popup di conferma prima della definitiva cancellazione;

* E' stata modificato il componente AnswerForm ( e il relativo EditAnswerForm) rinominandoli in QaForm e EditQaForm in modo da permettere il riuso anche per le Domande.

* E' stato implementata la possibilità di aggiungere una domanda, prevedendo le opportune API e gestendo gli opportuni _path_ in express;

* Sono stati aggiunta, alla pagina della singola domanda, alla destra del testo della stessa, due pulsanti per la modifica e la cancellazione della stessa (prevedendo i limiti in base all'utente loggato);

* In merito al punto precedente è stata impostata la domanda non come posizione nell'array ma facendo un filtro sull'oggetto con tutte le domande passato.

* E' stato implementata la possibilità di eliminare una domanda prevedendo dei limiti (Non è possibile eliminare una domanda di cui non siamo autori, e non è possibile eliminare una domanda che abbia già delle risposte).