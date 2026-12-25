/* Data for the server map, the fault drill, the limits page, the study order and the glossary. */

/* The path of one request, from a phone to the disk. */
const HOPS = [
{ id: "dns", zone: "The internet", name: "DNS", sub: "sslip.io", lesson: "dns",
  what: "The browser asks for the address behind the name. sslip.io reads it out of the name itself and answers {{ip}}.",
  breaks: "The name can't be found. SSH to the bare IP address still works.",
  check: "nslookup {{host}}.sslip.io", where: "your computer" },
{ id: "gateway", zone: "Oracle's network", name: "Internet gateway and route", sub: "VCN", lesson: "vcn",
  what: "Traffic for your public IP enters the VCN through the internet gateway. The route table is what lets replies find their way back out.",
  breaks: "Everything times out, SSH included, although the Console shows the VM as Running.",
  check: "Networking → VCN → Route tables: look for 0.0.0.0/0 → internet gateway", where: "the Console" },
{ id: "seclist", zone: "Oracle's network", name: "Security list", sub: "Firewall 1", lesson: "firewalls",
  what: "Oracle checks the subnet's ingress rules. Ports 80 and 443 must be allowed. Anything else is dropped without an answer.",
  breaks: "The site hangs, then times out. SSH still works, because port 22 has its own rule.",
  check: "Networking → Subnet → Security list: look for TCP 80 and 443 from 0.0.0.0/0", where: "the Console" },
{ id: "vm", zone: "Your VM", name: "The VM", sub: "E2.1.Micro, Ubuntu", lesson: "shapes",
  what: "Oracle translates the public address to the VM's private one and delivers the packet to its virtual network card.",
  breaks: "Everything times out, SSH included, and the Console shows the VM as Stopped. Reclaiming an idle VM can look like this.",
  check: "Compute → Instances: is the state Running?", where: "the Console" },
{ id: "iptables", zone: "Your VM", name: "iptables", sub: "Firewall 2", lesson: "firewalls",
  what: "Ubuntu checks its own rules, top to bottom. The ACCEPT lines for 80 and 443 must come before the REJECT line.",
  breaks: "The site fails at once with “No route to host”. SSH still works.",
  check: "sudo iptables -L INPUT -n --line-numbers", where: "the VM" },
{ id: "caddy", zone: "Your VM", name: "Caddy", sub: "Ports 80 and 443", lesson: "https",
  what: "Caddy decrypts HTTPS, reads the hostname and picks the right site. It also gets and renews the certificates.",
  breaks: "Every site on the server fails at once with “Connection refused”. SSH still works.",
  check: "sudo systemctl status caddy", where: "the VM" },
{ id: "app", zone: "Your VM", name: "Node service", sub: "127.0.0.1 only", lesson: "linux",
  what: "The app gets the request on a private port, such as 8080. systemd started it and restarts it after a crash.",
  breaks: "One site shows “502 Bad Gateway”. Your other sites work.",
  check: "systemctl --failed; journalctl -u YOUR-SERVICE -n 50", where: "the VM" },
{ id: "disk", zone: "Your VM", name: "Boot volume", sub: "The saved data", lesson: "block",
  what: "The app reads and writes its data on the boot volume, a network disk that is separate from the VM itself.",
  breaks: "Pages open, but saving fails. The disk is full or the folder has the wrong owner.",
  check: "df -h /", where: "the VM" }
];

/* Drill: clues → which hop is broken. */
const FAULTS = [
{ hop: "dns", browser: "“This site can't be reached. The server's IP address could not be found.”", ssh: "Works, using the IP address", console: "VM is Running", why: "The browser never got an address, and the bare IP works. Only the name is broken." },
{ hop: "gateway", browser: "Loads for a long time, then times out", ssh: "Times out", console: "VM is Running. Someone tidied up the VCN this morning", why: "Nothing gets through on any port, yet the VM runs. The path in or out of the VCN is missing: check the gateway and its route rule." },
{ hop: "seclist", browser: "Loads for a long time, then times out", ssh: "Works", console: "VM is Running", why: "Silence means the packet was dropped, and SSH proves the route is fine. A security list drops quietly; iptables on Oracle's Ubuntu rejects at once." },
{ hop: "vm", browser: "Loads for a long time, then times out", ssh: "Times out", console: "VM is Stopped. There is an email from Oracle about idle instances", why: "The machine is off. Start it from the Console. An ephemeral IP survives a stop." },
{ hop: "iptables", browser: "Fails immediately", ssh: "Works. curl from your computer says “No route to host”", console: "VM is Running. The security list allows 443", why: "An immediate rejection comes from something that answered. The REJECT rule in Oracle's Ubuntu image gives exactly this message." },
{ hop: "caddy", browser: "“Connection refused” on every one of your sites", ssh: "Works", console: "VM is Running. Someone edited the Caddyfile and restarted", why: "Refused means the VM was reached but nothing listens on the port. Caddy listens there for all sites, so all of them fail." },
{ hop: "app", browser: "“502 Bad Gateway” on one site. The others work", ssh: "Works", console: "VM is Running", why: "Caddy itself writes the 502 when the app behind it doesn't answer. Look at that app's service and its log." },
{ hop: "disk", browser: "The site opens, but every save gives an error", ssh: "Works", console: "VM is Running. Logs grew all month", why: "Reading works and writing doesn't, which points at a full disk. Confirm it with df -h." }
];

/* What to study first for a server like this one. */
const PLAN = [
{ title: "Stay safe", goal: "You can't be billed, locked out or caught by surprise.", lessons: ["accounts", "bites", "ssh", "iam"] },
{ title: "Follow a request", goal: "You can explain every step from a phone to your app.", lessons: ["cidr", "vcn", "firewalls", "dns", "https"] },
{ title: "Run the machine", goal: "You can find out why something stopped, and fix it.", lessons: ["shapes", "linux", "monitoring", "hardening"] },
{ title: "Survive losing it", goal: "You can rebuild everything from copies outside the VM.", lessons: ["block", "object", "rebuild"] },
{ title: "Know the rest of Oracle Cloud", goal: "You know what else exists and when it's worth using.", lessons: ["cloud", "regions", "tenancy", "whatfree", "databases", "iac", "ha", "next"] }
];

const LIMITS = [
{ group: "Compute", rows: [
 ["AMD Micro VMs", "2 × VM.Standard.E2.1.Micro", "Each: 1/8 OCPU with bursts, 1 GB memory, up to 50 Mbps to the internet"],
 ["Arm VMs (A1.Flex)", "2 OCPUs and 12 GB in total", "1,500 OCPU-hours and 9,000 GB-hours a month. Was 4 and 24 before 2026"],
 ["Idle rule", "Under 20% for 7 days", "CPU and network, plus memory on A1. Such VMs may be reclaimed"]] },
{ group: "Storage", rows: [
 ["Boot and block volumes", "200 GB in total", "Home region only. Default boot volume is about 50 GB"],
 ["Volume backups", "5 in total", "Boot and block together"],
 ["Object Storage", "20 GB in total", "Standard, Infrequent Access and Archive combined, on a free-only account"],
 ["Object Storage requests", "50,000 a month", ""]] },
{ group: "Network", rows: [
 ["Outbound traffic", "10 TB a month", ""],
 ["Virtual cloud networks", "2", "On a free-only account"],
 ["Load balancer", "1 at 10 Mbps", "16 listeners, 16 backend sets"],
 ["Network load balancer", "1", "50 listeners, 512 servers per backend set"],
 ["Site-to-Site VPN", "50 IPSec connections", ""],
 ["VCN flow logs", "10 GB a month", "Shared with the Logging service"],
 ["Email on port 25", "Blocked", "Use Email Delivery, or port 587"]] },
{ group: "Databases", rows: [
 ["Autonomous Database", "2", "Each 1 CPU, 20 GB, 20 sessions. Can't be scaled"],
 ["MySQL HeatWave", "1 system", "50 GB storage and 50 GB backup"],
 ["NoSQL", "3 tables of 25 GB", "133 million reads and 133 million writes a month"]] },
{ group: "Security", rows: [
 ["Vault secrets", "150", "Software-protected keys are unlimited; 20 HSM key versions"],
 ["Certificates", "150", "And 5 certificate authorities"],
 ["Bastion", "Free", ""]] },
{ group: "Operations", rows: [
 ["Monitoring", "500 million points in", "And 1 billion points read"],
 ["Notifications", "1,000 emails a month", "And 1 million HTTPS messages"],
 ["Email Delivery", "3,000 emails a month", ""],
 ["Application monitoring", "1,000 events an hour", "And 10 synthetic checks an hour"],
 ["Resource Manager", "100 stacks", "2 jobs at once"],
 ["Connector Hub", "2 connectors", ""],
 ["Dashboards", "100", ""]] }
];
const LIMITS_CHECKED = "25 December 2026";
const LIMITS_URL = "https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm";

const GLOSSARY = [
["A1.Flex", "The Arm VM shape with a free allowance. You choose its OCPUs and memory.", "shapes"],
["Alarm", "A rule that watches a metric and sends a notification.", "monitoring"],
["APEX", "Oracle's browser tool for building apps on a database.", "databases"],
["Autonomous Database", "An Oracle database that Oracle patches, tunes and backs up.", "databases"],
["Availability domain (AD)", "A separate data centre inside a region.", "regions"],
["Bastion", "Time-limited access to machines without a public IP.", "hardening"],
["Block volume", "An extra network disk for a VM.", "block"],
["Boot volume", "The network disk that holds a VM's operating system.", "block"],
["Bucket", "A container for files in Object Storage.", "object"],
["Caddy", "A web server and reverse proxy that handles HTTPS certificates itself.", "https"],
["CIDR", "Notation for a range of addresses, such as 10.0.0.0/16.", "cidr"],
["cloud-init", "The program that sets up a VM on its first boot.", "ssh"],
["Cloud Shell", "A ready-to-use terminal inside the Console.", "iac"],
["Compartment", "A logical folder for resources and a boundary for permissions.", "tenancy"],
["Console connection", "Access to a VM's serial port when its network is broken.", "ssh"],
["Dynamic group", "A group whose members are resources, such as VMs.", "iam"],
["DRG", "Dynamic routing gateway: joins a VCN to VPNs and other networks.", "vcn"],
["E2.1.Micro", "The small free x86 VM shape: 1/8 OCPU and 1 GB.", "shapes"],
["Egress", "Traffic leaving. Ingress is traffic arriving.", "firewalls"],
["Ephemeral IP", "A public address that lasts as long as its VM.", "dns"],
["Fault domain", "Hardware in an AD that doesn't share a single point of failure.", "regions"],
["Home region", "The permanent region where your free resources live.", "regions"],
["IAM", "Identity and Access Management: users, groups and policies.", "iam"],
["Instance", "A running (or stopped) virtual machine.", "shapes"],
["Instance principal", "A VM's own identity, used instead of a stored key.", "iam"],
["Internet gateway", "The door between a VCN and the internet.", "vcn"],
["iptables", "The firewall inside Oracle's Ubuntu images.", "firewalls"],
["Load balancer", "Spreads requests over several healthy servers.", "ha"],
["NAT gateway", "Lets private VMs reach out without being reachable.", "vcn"],
["NSG", "Network security group: firewall rules for chosen machines.", "firewalls"],
["Object Storage", "File storage reached by API. Good for backups.", "object"],
["OCID", "The unique ID of any OCI resource.", "tenancy"],
["OCPU", "One physical core: two threads on x86, one on A1.", "shapes"],
["Pay As You Go", "A paid account. Always Free amounts still cost nothing.", "accounts"],
["Policy", "A sentence that grants a group access to something.", "iam"],
["Pre-authenticated request", "A link that gives temporary access to stored files.", "object"],
["Region", "A geographic location, such as il-jerusalem-1.", "regions"],
["Reserved IP", "A public address you keep until you delete it.", "dns"],
["Resource Manager", "Oracle's hosted Terraform.", "iac"],
["Reverse proxy", "One public server that passes requests to private apps.", "https"],
["Route table", "Rules that send traffic to the right gateway.", "vcn"],
["RPO and RTO", "How much data you may lose, and how long you may be down.", "ha"],
["Security list", "Firewall rules for a whole subnet.", "firewalls"],
["Service gateway", "A private path to Oracle services.", "vcn"],
["Shape", "A VM's hardware type.", "shapes"],
["sslip.io", "A DNS service that reads the IP address out of the name.", "dns"],
["Stateful rule", "A firewall rule that lets replies through automatically.", "firewalls"],
["Subnet", "A part of a VCN, public or private.", "vcn"],
["systemd", "Starts Linux services and restarts them after a crash.", "linux"],
["Tenancy", "Your whole Oracle Cloud account.", "tenancy"],
["Terraform", "Describes infrastructure in files that you can run again.", "iac"],
["TLS", "The encryption behind HTTPS.", "https"],
["Vault", "Stores encryption keys and secrets.", "hardening"],
["VCN", "Virtual Cloud Network: your private network in a region.", "vcn"],
["VNIC", "A VM's virtual network card. Public IPs belong to it.", "dns"]
];
if (typeof module !== "undefined") module.exports = { HOPS, FAULTS, PLAN, LIMITS, GLOSSARY };
