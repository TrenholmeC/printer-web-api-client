# Printer Web API Client

The Printer Web API Client is a program to poll print jobs from the [Printer Web API Server](https://github.com/TrenholmeC/printer-web-api-server/tree/main) to be sent to a physical printer (typically within the local network) to be printed.

## config.json

* key => printer api key, needs to be defined in ``keys.json`` with ``type`` set to ``printer`` on the server ([example](https://github.com/TrenholmeC/printer-web-api-server/blob/main/keys.json.example)).

* api => the URL pointing at the root of the API on the server (``https://print-jobs.example.com/api/``).

* ipp => ipp URL to the physical printer's Internet Printer Protocol endpoint (``ipp://192.168.0.0/ipp/print``).

* dev => the device name of the physical printer in the CUPS suite of CLI programs for the client environment.

* rpi => whether or not the client is a Raspberry Pi with a functional camera to take a confirmation photo of a print job's ejected sheet of paper after it's finished (uses CLI command ``rpicam-still``).