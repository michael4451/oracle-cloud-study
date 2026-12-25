/* The course. Each lesson: id, title, mins, why, body (HTML), server (how it shows up on the learner's own VM),
   lab (steps), quiz: [question, [right answer, wrong, wrong, ...], explanation]. The app shuffles the answers.
   {{ip}} becomes the server address saved on this device; {{host}} the same address with dashes. */
const DOCS = "https://docs.oracle.com/en-us/iaas/Content/";
const MODULES = [
{ id: "basics", title: "The big picture", lessons: [
{ id: "cloud", title: "What you are renting", mins: 6, why: "Decides which problems are yours and which are Oracle's.",
body: `<p>Oracle Cloud Infrastructure (OCI) is a set of data centres you control through a website or an API. Nearly everything in it is one of four things: <b>compute</b> (machines), <b>network</b> (how they reach each other and the internet), <b>storage</b> (where data survives), and <b>identity</b> (who may do what). Every other service is built from those four.</p>
<h3>How much Oracle runs for you</h3>
<table><tr><th>Type</th><th>Oracle runs</th><th>You run</th><th>OCI example</th></tr>
<tr><td>IaaS</td><td>Building, hardware, virtualisation</td><td>Operating system, apps, data</td><td>A compute VM</td></tr>
<tr><td>PaaS</td><td>Also the OS and the platform</td><td>Your schema, code, data</td><td>Autonomous Database</td></tr>
<tr><td>SaaS</td><td>Everything but your data and users</td><td>Settings and access</td><td>A finished business app</td></tr></table>
<h3>Shared responsibility</h3>
<p>Oracle secures the building, the hardware and the layer that keeps tenants apart. On a VM you secure everything from the operating system upward: updates, firewall rules, SSH keys, app bugs and backups. If your VM is broken into through an old package, that was your half.</p>
<h3>Two ways in</h3>
<p>The <b>control plane</b> is the Console and API: create a VM, open a port. The <b>data plane</b> is the thing itself working: your site answering. They fail separately. You can be locked out of the Console while your site runs perfectly.</p>`,
server: `<p>Your VM is IaaS. Oracle keeps the hardware alive; Ubuntu updates, the Caddy web server, the Node apps and their data are all yours.</p>`,
quiz: [
["Your Ubuntu VM is hacked through a package you never updated. Whose responsibility was that?", ["Yours: on IaaS you own the operating system", "Oracle's: it provided the Ubuntu image", "Canonical's: it makes Ubuntu", "Nobody's: free VMs have no owner"], "On IaaS, Oracle's responsibility stops at the virtual machine. Everything inside it is yours."],
["You can't sign in to the Console. What happens to your website?", ["It keeps running", "It stops within an hour", "It becomes read-only", "It moves to another region"], "The Console is the control plane. The running VM is the data plane and doesn't depend on your sign-in."]] },

{ id: "regions", title: "Regions, availability and fault domains", mins: 6, why: "Your home region is permanent, and it limits where free resources can live.",
body: `<p>A <b>region</b> is a geographic location, such as <code>il-jerusalem-1</code> or <code>eu-frankfurt-1</code>. Inside it are one or three <b>availability domains</b> (ADs): separate data centres with independent power and cooling. Each AD has three <b>fault domains</b>: groups of hardware that don't share a single point of failure.</p>
<table><tr><th>If this fails</th><th>You survive by spreading across</th></tr><tr><td>A server or rack</td><td>Fault domains</td></tr><tr><td>A data centre</td><td>Availability domains</td></tr><tr><td>A whole city</td><td>Regions</td></tr></table>
<h3>Home region</h3>
<p>You pick a <b>home region</b> at sign-up and can't change it. Always Free VMs and Autonomous Databases can only be created there, and the free block storage counts only there. Identity settings are also mastered there and copied outward.</p>
<h3>What lives at which level</h3>
<ul><li><b>Global:</b> users, groups, policies, compartments</li><li><b>Regional:</b> VCNs, Object Storage buckets, reserved public IPs</li><li><b>One AD:</b> compute instances, block and boot volumes</li></ul>
<p>So a volume can only attach to a VM in the same AD.</p>`,
server: `<p>Your address belongs to Oracle's Jerusalem range, <code>il-jerusalem-1</code>. Jerusalem has <b>one</b> availability domain. Two VMs there can sit in different fault domains, but nothing in that region alone protects you from losing the data centre. Your protection is a copy of the data somewhere else.</p>`,
quiz: [
["Jerusalem has one availability domain. What is the most separation two VMs can have inside it?", ["Different fault domains", "Different availability domains", "Different regions", "None at all"], "Every AD has three fault domains, even in single-AD regions."],
["You want your Always Free VM in Frankfurt, but your home region is Jerusalem. What can you do?", ["It isn't possible; free VMs live in the home region only", "Subscribe to Frankfurt and create it there free", "Change the home region in settings", "Move the VM's boot volume to Frankfurt"], "The home region is fixed at sign-up, and Always Free compute exists only there."],
["Which of these belongs to a single availability domain?", ["A block volume", "A VCN", "An Object Storage bucket", "An IAM policy"], "Volumes and instances live in one AD. VCNs and buckets are regional, policies are global."]] },

{ id: "tenancy", title: "Tenancy, compartments and OCIDs", mins: 5, why: "This is how everything in your account is named and organised.",
body: `<p>Your <b>tenancy</b> is your whole account. Its top level is the <b>root compartment</b>. A <b>compartment</b> is a folder for resources that also acts as a permission boundary: you can let someone manage one compartment and see nothing else.</p>
<ul><li>Compartments can nest up to six levels.</li><li>They are logical, not physical. Two VMs in different compartments can share a network.</li><li>They span all regions.</li><li>Most resources can be moved between them later.</li></ul>
<h3>OCIDs</h3>
<p>Every resource has a unique ID, an <b>OCID</b>:</p><pre>ocid1.instance.oc1.il-jerusalem-1.&lt;long unique part&gt;</pre>
<p>Read it left to right: version, resource type, realm (<code>oc1</code> is the commercial cloud), region, unique part. An OCID isn't a password, but don't publish it needlessly.</p>
<h3>The most common "it disappeared" mistake</h3>
<p>Console lists show <b>one region</b> and <b>one compartment</b> at a time. If a resource seems missing, check the region picker at the top and the compartment filter before anything else.</p>`,
server: `<p>With a default setup, your VM, its network and its boot volume all sit in the root compartment. That's fine for one person. A separate compartment is worth it once you experiment, so test resources are easy to spot and delete.</p>`,
lab: ["Open the Console and note the region shown at the top.", "Open Compute → Instances, then switch the compartment filter and watch the list change.", "Open your instance and find its OCID, availability domain, fault domain and shape."],
quiz: [
["Your VM is missing from the Console list but the site works. What do you check first?", ["The selected region and compartment", "Whether the VM was deleted", "The security list", "Your billing status"], "Lists are filtered by region and compartment. A working site proves the VM exists."],
["What is a compartment?", ["A logical container that permissions can apply to", "A rack in the data centre", "A private network", "A type of storage volume"], "Compartments organise resources and set access boundaries. They have no physical location."]] }]},

{ id: "free", title: "The Always Free tier", lessons: [
{ id: "accounts", title: "Trial, Always Free and Pay As You Go", mins: 6, why: "Tells you exactly when Oracle can and can't charge you.",
body: `<p>Oracle's free offer is two separate things that people mix up.</p>
<table><tr><th>State</th><th>What you have</th><th>Can you be billed?</th></tr>
<tr><td><b>Free Trial</b></td><td>$300 credit for up to 30 days, plus Always Free resources</td><td>No</td></tr>
<tr><td><b>Always Free</b></td><td>Only the Always Free resources, with no time limit</td><td>No, unless you upgrade</td></tr>
<tr><td><b>Pay As You Go</b></td><td>Everything. Always Free amounts still cost nothing</td><td><b>Yes</b>, for anything above them</td></tr></table>
<h3>When the trial ends</h3>
<ul><li>The account stays open and Always Free resources keep running.</li><li>Paid resources made with the credit are reclaimed.</li><li>If your Arm VMs total more than 2 OCPUs or 12 GB, <b>all</b> of them are disabled, then deleted after 30 days, unless you shrink them first or upgrade.</li><li>If you hold more than 20 GB in Object Storage, <b>all objects are deleted</b>.</li></ul>
<h3>Should you upgrade?</h3>
<p>If zero cost is a firm rule, stay on Always Free: requests beyond the limit are refused rather than billed. Pay As You Go adds access to every service, but one wrong click can cost money, and a budget alert only <i>tells</i> you. It doesn't stop spending.</p>
<p class="src"><a href="${DOCS}FreeTier/freetier.htm">Oracle: Free Tier overview</a></p>`,
server: `<p>Your setup notes say to never press <b>Upgrade to Pay As You Go</b>. That one decision is what guarantees a zero bill, more than any monitoring could.</p>`,
quiz: [
["You are on Always Free only and ask for more than the limit. What happens?", ["The request is refused", "You are billed for the extra", "Your account is closed", "It works for 30 days"], "Without an upgrade there is nothing to bill. You get a limit error."],
["After upgrading to Pay As You Go, what do Always Free resources cost?", ["Nothing, within the Always Free limits", "Full price from the first hour", "Half price", "Nothing for 30 days only"], "The free allowance stays. You pay only for what goes over it."],
["What does a budget alert do?", ["Notifies you when spending reaches a threshold", "Stops resources at the threshold", "Refunds overspending", "Blocks new resources"], "Budgets watch and warn. They don't cap spending."]] },

{ id: "whatfree", title: "Everything you get for free", mins: 8, why: "You are probably using a small part of it.",
body: `<p>These are the parts most useful to one person running small projects. The <a href="#/limits">Limits page</a> has the full list and a calculator.</p>
<table><tr><th>Need</th><th>Free amount</th></tr>
<tr><td>Small x86 VMs</td><td>2 × <code>VM.Standard.E2.1.Micro</code>, each 1/8 OCPU and 1 GB memory</td></tr>
<tr><td>Arm VMs</td><td>2 OCPUs and 12 GB in total, as one VM or two</td></tr>
<tr><td>Disks</td><td>200 GB of boot and block volumes together, plus 5 volume backups</td></tr>
<tr><td>File storage by API</td><td>20 GB Object Storage, 50,000 requests a month</td></tr>
<tr><td>Traffic out</td><td>10 TB a month</td></tr>
<tr><td>Oracle databases</td><td>2 Autonomous Databases, 20 GB each</td></tr>
<tr><td>Other databases</td><td>1 MySQL HeatWave system (50 GB); NoSQL with 3 tables of 25 GB</td></tr>
<tr><td>Load balancing</td><td>1 load balancer at 10 Mbps, 1 network load balancer</td></tr>
<tr><td>Email and alerts</td><td>3,000 delivered emails and 1,000 email notifications a month</td></tr>
<tr><td>Secrets</td><td>150 Vault secrets</td></tr></table>
<h3>Old tutorials are wrong about Arm</h3>
<p>For years the Arm allowance was 4 OCPUs and 24 GB. Oracle cut it in 2026 to <b>1,500 OCPU-hours and 9,000 GB-hours a month</b>, which is 2 OCPUs and 12 GB running nonstop. Many guides, and some Oracle pages, still show the old numbers.</p>
<h3>The allowances stack</h3>
<p>The Arm allowance is separate from the two Micro VMs. You can run all three machines, as long as their boot volumes fit in 200 GB.</p>
<p class="src"><a href="${DOCS}FreeTier/freetier_topic-Always_Free_Resources.htm">Oracle: Always Free Resources</a>, checked 25 December 2026</p>`,
server: `<p>Your notes describe one Micro VM. If that is all you run, then the second Micro, the whole 2 OCPU / 12 GB Arm allowance, 20 GB of Object Storage and both databases are still unused.</p>`,
quiz: [
["What is the current Always Free Arm (A1) allowance, running all month?", ["2 OCPUs and 12 GB", "4 OCPUs and 24 GB", "1 OCPU and 6 GB", "2 OCPUs and 24 GB"], "It was halved in 2026. 4 OCPUs and 24 GB is the old figure."],
["You run one Micro VM. Can you add a 2 OCPU / 12 GB Arm VM for free?", ["Yes, if the disks fit in 200 GB together", "No, you must delete the Micro first", "No, only one VM is free", "Yes, but only for 30 days"], "Micro and Arm allowances are separate. The 200 GB of volume storage is shared."],
["How much outbound traffic is free each month?", ["10 TB", "10 GB", "100 GB", "1 TB"], "10 TB is unusually generous, and far more than a personal site uses."]] },

{ id: "bites", title: "The rules that catch people", mins: 7, why: "Each of these can take down a free server.",
body: `<h3>1. Idle VMs can be reclaimed</h3>
<p>Oracle may reclaim an Always Free VM when, over 7 days, <b>all</b> of these hold:</p>
<ul><li>95th-percentile CPU use is below 20%</li><li>Network use is below 20%</li><li>Memory use is below 20% (Arm A1 shapes only)</li></ul>
<p>A quiet personal server easily meets this. Look for Oracle's email and check that the site is up. Don't run fake load to dodge the rule. Plan so that losing the VM is a nuisance, not a disaster.</p>
<h3>2. "Out of host capacity"</h3>
<p>This means the region has no free machines of that shape right now. It isn't your mistake. Try another AD if the region has one, or try again later. It also means that <b>a VM you terminate may be hard to get back</b>.</p>
<h3>3. Every VM needs a boot volume</h3>
<p>The default boot volume is about 50 GB. Four VMs' worth of disks uses the whole 200 GB, and a boot volume you kept after deleting its VM still counts.</p>
<h3>4. Free in the home region only</h3>
<p>Compute, volumes and Autonomous Databases are free only there.</p>
<h3>5. Outgoing email on port 25 is blocked</h3>
<p>Use the Email Delivery service or another provider on port 587.</p>
<h3>6. Limits can change</h3>
<p>The 2026 Arm cut proved it. Keep your setup portable: scripts and backups that would work on any Ubuntu machine.</p>`,
server: `<p>A Micro VM is judged on CPU and network only. A few low-traffic Node apps are the kind of load that can look idle, so treat reclaiming as a real possibility. If the VM is only stopped, start it from the Console. Your apps keep offline copies on each device, which also softens the blow.</p>`,
quiz: [
["When can Oracle treat a Micro VM as idle?", ["CPU and network both under 20% for 7 days", "Memory under 20% for 7 days", "No SSH sign-in for 7 days", "No Console sign-in for 30 days"], "All applicable tests must hold. The memory test applies to A1 shapes only."],
["Creating an Arm VM fails with \"Out of host capacity\". What does it mean?", ["The region has no free machines of that shape right now", "You passed your free limit", "Your disk is full", "Your VCN has no addresses left"], "It's a shortage on Oracle's side. Going over your limit gives a different, limit-related error."],
["Your app can't send mail through port 25. Why?", ["OCI blocks outgoing port 25 by default", "Caddy already uses it", "Ubuntu has no mail support", "The security list blocks all outgoing traffic"], "It's blocked to prevent spam. Use Email Delivery, or a provider on port 587."]] }]},

{ id: "network", title: "Networking", lessons: [
{ id: "cidr", title: "IP addresses, CIDR and ports", mins: 7, why: "Every firewall rule and subnet is written in this notation.",
body: `<p>An IPv4 address is 32 bits written as four numbers. <b>CIDR</b> notation describes a range: the number after the slash says how many leading bits are fixed.</p>
<table><tr><th>CIDR</th><th>Means</th><th>Addresses</th></tr>
<tr><td><code>0.0.0.0/0</code></td><td>Anywhere</td><td>All</td></tr>
<tr><td><code>10.0.0.0/16</code></td><td>10.0.x.x</td><td>65,536</td></tr>
<tr><td><code>10.0.0.0/24</code></td><td>10.0.0.x</td><td>256</td></tr>
<tr><td><code>203.0.113.7/32</code></td><td>That one address</td><td>1</td></tr></table>
<p>A bigger number after the slash means a <i>smaller</i> range. In each OCI subnet, three addresses are reserved, so a /24 leaves 253 usable.</p>
<h3>Private and public</h3>
<p><code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> and <code>192.168.0.0/16</code> are private: they never travel on the internet. Inside your VM you see only its private address. Oracle translates the public one to it outside the machine.</p>
<h3>Ports</h3>
<p>An address finds the machine; a <b>port</b> finds the program. 22 is SSH, 80 is HTTP, 443 is HTTPS. A program listening on <code>127.0.0.1:8080</code> accepts connections only from the same machine; on <code>0.0.0.0:8080</code> it accepts them on every interface.</p>`,
server: `<p>Your apps listen on <code>127.0.0.1</code> behind Caddy. So even if a firewall rule were too open, nobody outside could reach the Node ports directly.</p>`,
lab: ["Connect with SSH.", "Run <code>ip -4 addr</code>. You'll see a private address, not your public one.", "Run <code>sudo ss -tlnp</code> and sort the programs into “127.0.0.1” and “every interface”."],
quiz: [
["Which source range allows only a single address?", ["203.0.113.7/32", "203.0.113.7/0", "203.0.113.0/24", "0.0.0.0/0"], "/32 fixes all 32 bits. /0 fixes none, so it means anywhere."],
["A Node app listens on 127.0.0.1:8080. Who can connect to it?", ["Only programs on the same VM", "Anyone, if port 8080 is open", "Any VM in the VCN", "Only the VM's owner"], "127.0.0.1 is the loopback address. Traffic to it never comes from outside."],
["You run `ip addr` on the VM and don't see its public IP. Why?", ["Oracle maps the public IP to the private one outside the VM", "The public IP was released", "The VM has no internet access", "You need sudo to see it"], "The VM only knows its private address. The translation happens in Oracle's network."]] },

{ id: "vcn", title: "VCN, subnets, routes and gateways", mins: 9, why: "This is the network your server lives in. Learn it once and every cloud makes sense.",
body: `<p>A <b>Virtual Cloud Network</b> (VCN) is your private network inside a region. You choose its range, for example <code>10.0.0.0/16</code>, and divide it into <b>subnets</b>.</p>
<h3>Public and private subnets</h3>
<p>In a <b>public</b> subnet, VMs may have public IPs. In a <b>private</b> subnet they can't, so nothing on the internet can start a connection to them. Databases usually belong in a private one.</p>
<h3>Gateways: the doors</h3>
<table><tr><th>Gateway</th><th>What it's for</th></tr>
<tr><td>Internet gateway</td><td>Traffic both ways between public IPs and the internet</td></tr>
<tr><td>NAT gateway</td><td>Private VMs reach out; nobody reaches in</td></tr>
<tr><td>Service gateway</td><td>Reach Oracle services such as Object Storage without the internet</td></tr>
<tr><td>Dynamic routing gateway</td><td>VPN, on-premises and other networks</td></tr></table>
<h3>Route tables: the signs to the doors</h3>
<p>A gateway does nothing until a <b>route rule</b> sends traffic to it. The usual rule in a public subnet: destination <code>0.0.0.0/0</code>, target internet gateway. Traffic inside the VCN needs no rule.</p>
<h3>To be reachable from the internet, a VM needs all of these</h3>
<ol><li>A public subnet</li><li>A public IP</li><li>An internet gateway</li><li>A route rule to it</li><li>A security rule allowing the port</li></ol>
<p>Remove any one and the site is unreachable. A free-only tenancy can have up to 2 VCNs.</p>
<p class="src"><a href="${DOCS}Network/Concepts/overview.htm">Oracle: Networking overview</a></p>`,
server: `<p>Creating a VM with default networking builds the VCN, public subnet, internet gateway and route rule for you. That's convenient, but it also means you may have never seen them. The lab fixes that.</p>`,
lab: ["Open Networking → Virtual cloud networks and open your VCN.", "Find its CIDR, its subnet, and the internet gateway.", "Open the route table and find the rule for <code>0.0.0.0/0</code>.", "Draw the path on paper from the internet to your VM. Compare it with the <a href='#/server'>server page</a>."],
quiz: [
["The internet gateway exists, but no VM can reach the internet. What is most likely missing?", ["A route rule sending 0.0.0.0/0 to it", "A second VCN", "A load balancer", "A reserved public IP"], "A gateway is only a door. The route table is what sends traffic to it."],
["A private VM must download updates but never be reachable from outside. What does it need?", ["A NAT gateway", "An internet gateway", "A public IP", "A bastion"], "NAT allows connections that start inside, and none that start outside."],
["What does a service gateway give you?", ["Access to Oracle services without crossing the internet", "A support line to Oracle", "Faster SSH", "A public address for services"], "For example, a private VM can store backups in Object Storage through it."]] },

{ id: "firewalls", title: "The two firewalls", mins: 9, why: "“I opened the port and it still doesn't work” is almost always this.",
body: `<p>A packet to your VM passes <b>two separate firewalls</b>, and both must allow it.</p>
<h3>Firewall 1: Oracle's network</h3>
<ul><li>A <b>security list</b> applies to every machine in a subnet.</li><li>A <b>network security group</b> (NSG) applies to the machines you put in it. Oracle recommends NSGs, because rules follow the machine's role.</li></ul>
<p>Rules only <i>allow</i>. If any rule in any list or group matches, the packet passes; otherwise it's dropped silently. The default list allows SSH in on port 22, a few ICMP messages, and everything out.</p>
<h3>Stateful and stateless</h3>
<p>A <b>stateful</b> rule (the default) remembers connections, so replies pass automatically. A <b>stateless</b> rule doesn't, so you need a rule in each direction. Use stateful unless you have a high-traffic reason not to.</p>
<h3>Firewall 2: inside Ubuntu</h3>
<p>Oracle's Ubuntu images ship with <code>iptables</code> rules that accept SSH and reject the rest. Rules are read top to bottom, so an ACCEPT added <i>after</i> the REJECT never runs. That is why you insert it higher:</p>
<pre>sudo iptables -L INPUT -n --line-numbers
sudo iptables -I INPUT 5 -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save</pre>
<p>Check the line numbers first: the new rule must land above the REJECT line.</p>
<div class="warn"><b>Don't use UFW on Oracle's Ubuntu images.</b> Most Ubuntu guides suggest it, but Oracle warns that it can stop the VM from booting, because the image's own rules protect the connection to its boot disk.</div>
<h3>Tell them apart by the symptom</h3>
<table><tr><th>What you see</th><th>Likely cause</th></tr>
<tr><td>Hangs, then times out</td><td>Security list or NSG dropped it</td></tr>
<tr><td>Fails at once, “No route to host”</td><td>iptables rejected it</td></tr>
<tr><td>Fails at once, “Connection refused”</td><td>Firewalls are fine; nothing is listening</td></tr></table>
<p class="src"><a href="${DOCS}Network/Concepts/securitylists.htm">Oracle: Security lists</a> · <a href="${DOCS}Compute/References/bestpracticescompute.htm">Compute best practices</a></p>`,
server: `<p>Your setup did both halves: an ingress rule for ports 80 and 443 in the Default Security List, and the two <code>iptables -I INPUT 5</code> lines saved with <code>netfilter-persistent</code>.</p>`,
lab: ["In the Console, open your subnet's security list and read every ingress rule aloud as a sentence.", "On the VM, run <code>sudo iptables -L INPUT -n --line-numbers</code> and find the same ports.", "Work out which line would reject port 8080."],
quiz: [
["You allowed port 443 in the security list, but a connection fails instantly with \"No route to host\". Where do you look?", ["iptables on the VM", "The route table", "The DNS record", "Caddy's settings"], "The network let it through, and something actively rejected it. Oracle's Ubuntu image does that with iptables."],
["Why shouldn't you turn on UFW on Oracle's Ubuntu image?", ["It can remove rules the VM needs to reach its boot disk", "It costs money", "It doesn't support HTTPS", "It disables the security list"], "Oracle warns that it may stop the instance from booting. Edit iptables instead."],
["You added an ACCEPT rule at the very end of the iptables INPUT chain and it has no effect. Why?", ["An earlier REJECT rule matched first", "iptables needs a reboot for every rule", "ACCEPT works only for outgoing traffic", "The security list overrides it"], "Rules run top to bottom and stop at the first match, so insert it above the REJECT."],
["With a stateful ingress rule for port 443, what do you need so that replies get out?", ["Nothing more", "An egress rule for port 443", "A NAT gateway", "A stateless rule"], "Stateful rules track the connection and allow its replies."]] },

{ id: "dns", title: "Public IPs, DNS and sslip.io", mins: 7, why: "Your site's name depends on one IP address staying yours.",
body: `<p><b>DNS</b> turns a name into an address. An <b>A record</b> maps a name to IPv4; <b>AAAA</b> maps to IPv6; <b>CNAME</b> maps to another name.</p>
<h3>What sslip.io does</h3>
<p>It is a public DNS service that reads the address out of the name itself. <code>{{host}}.sslip.io</code> answers <code>{{ip}}</code>, and so does <code>anything.{{host}}.sslip.io</code>. There's no sign-up and no record to edit. That's how one VM can have many site names.</p>
<h3>Ephemeral and reserved addresses</h3>
<table><tr><th></th><th>Ephemeral</th><th>Reserved</th></tr>
<tr><td>Stop and start the VM</td><td>Keeps it</td><td>Keeps it</td></tr>
<tr><td>Terminate the VM</td><td><b>Lost</b></td><td>Yours until you delete it</td></tr>
<tr><td>Move to another VM</td><td>No</td><td>Yes, in the same region</td></tr></table>
<p>A VM created with “Assign a public IPv4 address” gets an ephemeral one. You can't convert it to a reserved one while keeping the same number.</p>
<h3>Why this matters more with sslip.io</h3>
<p>The address <i>is</i> the name. If you lose the IP, every site name changes. For an installed web app that means a new origin: the browser treats it as a different site, with empty offline storage and a new sign-in. A name you control, such as a DuckDNS name or your own domain, can simply be pointed at the new address.</p>
<p class="src"><a href="${DOCS}Network/Tasks/managingpublicIPs.htm">Oracle: Public IP addresses</a></p>`,
server: `<p>All your sites hang off one address. Check in the Console whether it's ephemeral. If it is, <b>stopping</b> the VM is safe and <b>terminating</b> it loses every name at once. Before you ever rebuild, make sure each app's data has synced to the server or been exported.</p>`,
lab: ["Run <code>nslookup test.{{host}}.sslip.io</code> on your computer. It resolves although you never created “test”.", "In the Console, open your instance's VNIC and see whether the public IP is ephemeral or reserved."],
quiz: [
["Your VM has an ephemeral public IP. Which action loses the address?", ["Terminating the instance", "Rebooting the instance", "Stopping and starting the instance", "Restarting Caddy"], "An ephemeral address survives a stop. It goes when the instance is terminated."],
["Why does blog.203-0-113-7.sslip.io work without creating a record?", ["sslip.io reads the IP out of the name", "Oracle registers it automatically", "Caddy publishes DNS records", "Browsers understand dashed addresses"], "The service parses the address from whatever name you ask for."],
["Your sslip.io address changes. What happens to an offline web app installed from the old name?", ["The new name counts as a different site with empty storage", "It updates itself to the new name", "Nothing changes", "Its data moves with the certificate"], "Browser storage belongs to an origin, which includes the hostname."]] }]},

{ id: "compute", title: "Compute and running a server", lessons: [
{ id: "shapes", title: "Shapes: Micro and Arm", mins: 6, why: "Choosing the wrong shape is hard to undo.",
body: `<p>A <b>shape</b> is a VM's hardware: processor type, OCPUs, memory and network speed. A <b>flexible</b> shape lets you choose OCPUs and memory yourself.</p>
<p>An <b>OCPU</b> is a physical core. On x86 that's two threads (two vCPUs elsewhere); on Arm A1 it's one. Keep that in mind when comparing with other clouds.</p>
<table><tr><th></th><th>E2.1.Micro</th><th>A1.Flex</th></tr>
<tr><td>Processor</td><td>AMD, x86-64</td><td>Ampere, Arm64</td></tr>
<tr><td>Free size</td><td>1/8 OCPU, 1 GB, up to two VMs</td><td>2 OCPUs, 12 GB in total</td></tr>
<tr><td>Internet speed</td><td>Up to 50 Mbps</td><td>Grows with OCPUs</td></tr>
<tr><td>Good for</td><td>Small sites, a proxy, a monitor</td><td>Databases, containers, builds</td></tr></table>
<p>The Micro can briefly use more CPU than its 1/8 share, but sustained work is slow. Its real limit is <b>1 GB of memory</b>.</p>
<h3>Moving from Micro to Arm</h3>
<p>You can't resize one into the other, because the processors run different machine code. You create a new VM and move the apps. Node, Python and Caddy all run on Arm. Compiled x86 programs and some container images don't.</p>`,
server: `<p>Your notes choose the Micro. With 1 GB shared by Ubuntu, Caddy and several Node processes, memory will run out before CPU does. An Arm VM would give you about twelve times the memory for free, if Jerusalem has capacity.</p>`,
lab: ["On the VM run <code>uname -m</code>. <code>x86_64</code> means Micro, <code>aarch64</code> means Arm.", "Run <code>free -h</code> and look at the “available” column."],
quiz: [
["Can you resize an E2.1.Micro into an A1.Flex?", ["No, the processors are different; build a new VM", "Yes, while it's running", "Yes, after stopping it", "Only on Pay As You Go"], "x86 and Arm run different machine code, so the installed system can't be carried over."],
["What usually runs out first on a Micro VM?", ["Memory", "Outbound traffic", "Disk", "Public addresses"], "It has 1 GB for everything, while the disk is about 50 GB and traffic is 10 TB."],
["How many hardware threads does one x86 OCPU give?", ["Two", "One", "Four", "Eight"], "An x86 OCPU is one core with two threads. An A1 OCPU is one core with one thread."]] },

{ id: "ssh", title: "Images, first boot and SSH keys", mins: 7, why: "Losing the key file is the easiest way to lock yourself out.",
body: `<p>An <b>image</b> is the template a VM's disk starts from, such as Ubuntu 24.04. A <b>custom image</b> is one you make from your own VM.</p>
<h3>First boot</h3>
<p><b>cloud-init</b> runs once. It creates the user, installs your public SSH key and runs any script you supplied. With a good script, a blank VM can become your finished server with no manual steps.</p>
<h3>SSH keys</h3>
<p>You hold the <b>private</b> key; the VM holds the <b>public</b> one in <code>~/.ssh/authorized_keys</code>. Password sign-in is off. The user is <code>ubuntu</code> on Ubuntu and <code>opc</code> on Oracle Linux.</p>
<pre>ssh -i "$env:USERPROFILE\\.ssh\\YOUR-KEY.key" ubuntu@{{ip}}</pre>
<p>Oracle never has your private key and can't resend it. Keep a protected second copy, or add a second key from another computer to <code>authorized_keys</code>.</p>
<h3>If you're locked out</h3>
<ol><li>Try a <b>console connection</b>: it reaches the VM's serial port even when its network is broken.</li><li>Otherwise stop the VM, detach its boot volume, attach it to another VM as a data disk, repair the files, and put it back.</li></ol>
<h3>The metadata service</h3>
<p>From inside, a VM can ask Oracle about itself:</p>
<pre>curl -s -H "Authorization: Bearer Oracle" http://169.254.169.254/opc/v2/instance/</pre>
<p>The header is required in version 2. It blocks a common attack in which a web app is tricked into fetching internal addresses.</p>`,
server: `<p>One key file on your PC opens this server. Every deploy script uses it too. If that PC's disk died today, you'd lose both access and the ability to publish. Fixing that takes five minutes and is worth doing first.</p>`,
lab: ["Run the metadata command above on the VM. Find <code>shape</code>, <code>canonicalRegionName</code> and <code>faultDomain</code>.", "Copy your key file to a safe second place, such as a password manager.", "In the Console, find where “Console connection” is on the instance page, so you know it before you need it."],
quiz: [
["You lost your only private key. Can Oracle send it again?", ["No, Oracle never stored it", "Yes, through support", "Yes, from the instance page", "Only within 30 days"], "You can still recover through a console connection or by repairing the boot volume from another VM."],
["Which file on the VM decides whose keys are accepted?", ["~/.ssh/authorized_keys", "/etc/caddy/Caddyfile", "/etc/passwd", "~/.ssh/known_hosts"], "It holds public keys, one per line. known_hosts is the client's list of servers."],
["A bad firewall change broke SSH. What still reaches the VM?", ["A console connection", "A new public IP", "A second SSH key", "Restarting Caddy"], "It uses the serial port instead of the VM's network."]] },

{ id: "linux", title: "Keeping Linux services alive", mins: 9, why: "Most outages happen here, not in Oracle's cloud.",
body: `<p><b>systemd</b> starts programs at boot and restarts them when they crash. Each has a unit file in <code>/etc/systemd/system/</code>:</p>
<pre>[Unit]
Description=My app
After=network.target

[Service]
User=myapp
ExecStart=/usr/bin/node /opt/myapp/server.js
Restart=always
Environment=PORT=8080
MemoryMax=120M

[Install]
WantedBy=multi-user.target</pre>
<h3>The commands you'll use</h3>
<pre>systemctl status myapp          # is it running?
sudo systemctl restart myapp    # after changing the app
sudo systemctl daemon-reload    # after changing the unit file
sudo systemctl enable myapp     # start at every boot
journalctl -u myapp -n 50       # last 50 log lines
systemctl --failed              # anything broken?</pre>
<p><b>start</b> means now, <b>enable</b> means at boot. Forgetting <i>enable</i> gives you a site that vanishes after the next reboot.</p>
<h3>One user per app</h3>
<p>Each service should run as its own user that can't sign in and owns only its own data. If one app is broken into, the others stay protected. <code>DynamicUser=yes</code> makes systemd create one for you.</p>
<h3>When memory runs out</h3>
<p>The kernel kills a process, often the biggest one. Look for it with <code>journalctl -k | grep -i "out of memory"</code>. <code>MemoryMax</code> stops one app from starving the rest, and a swap file absorbs short peaks.</p>
<h3>When the disk fills</h3>
<p>Sites often keep loading while saving fails. Check with <code>df -h</code>. Usual causes are old logs, backups and packages: <code>sudo journalctl --vacuum-size=200M</code> and <code>sudo apt autoremove</code> help.</p>`,
server: `<p>You run several Node services this way, each with <code>Restart=always</code> and its own user. One already has a memory cap. On a 1 GB machine, the others would benefit from one too.</p>`,
lab: ["Run <code>systemctl list-units --type=service --state=running</code> and find your own services.", "Run <code>systemd-cgtop -m -n 1</code> to see memory by service.", "Run <code>free -h</code>, <code>df -h /</code> and <code>swapon --show</code>. Write the three results down as your baseline."],
quiz: [
["Your app works, but it's gone after every reboot. What did you forget?", ["systemctl enable", "systemctl start", "systemctl daemon-reload", "netfilter-persistent save"], "start runs it now. enable makes it start at boot."],
["You edited a unit file and restarted the service, but the old settings remain. What's missing?", ["sudo systemctl daemon-reload", "sudo apt update", "sudo reboot -f", "sudo caddy reload"], "systemd keeps unit files in memory until you tell it to read them again."],
["Pages load normally, but every save fails. What do you check early?", ["Free disk space", "The internet gateway", "The DNS record", "The certificate"], "Reading works on a full disk and writing doesn't. Folder permissions are the next suspect."]] },

{ id: "https", title: "Caddy, HTTPS and reverse proxying", mins: 7, why: "This is how one machine serves many secure sites.",
body: `<p>A <b>reverse proxy</b> is one public front door. It takes every request on ports 80 and 443, looks at the hostname, and passes the request to the right private app.</p>
<pre>app.example.com {
    encode gzip
    reverse_proxy 127.0.0.1:8080
}
docs.example.com {
    root * /srv/docs
    file_server
}</pre>
<p>The first block forwards to an app. The second serves files straight from disk, which needs no app at all.</p>
<h3>What HTTPS gives you</h3>
<p><b>TLS</b> encrypts the connection and proves the visitor reached the real server. The proof is a <b>certificate</b> signed by an authority that browsers trust. Service workers, and so offline web apps, need HTTPS too.</p>
<h3>Automatic certificates</h3>
<p>Caddy asks an authority such as Let's Encrypt. The authority checks that you control the name by connecting to your server on port 80 or 443. So a certificate fails if <b>DNS is wrong</b> or <b>both ports are closed</b>. Caddy also renews it for you.</p>
<h3>Change it safely</h3>
<pre>sudo cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.bak
sudo nano /etc/caddy/Caddyfile
sudo caddy validate --adapter caddyfile --config /etc/caddy/Caddyfile
sudo systemctl reload caddy</pre>
<p><b>reload</b> keeps the old settings if the new ones are bad, and drops no connections. All your sites share this file, so a careless <i>restart</i> with a typo takes them all down.</p>
<h3>Reading error codes</h3>
<ul><li><b>502</b>: Caddy works, the app behind it doesn't answer</li><li><b>500</b>: the app answered, but crashed on the request</li><li><b>404</b>: everything runs, the path is wrong</li></ul>`,
server: `<p>Caddy serves each site by its sslip.io subdomain. One is static files plus a small <code>/api</code> service, which is a good pattern: if the sync service stops, the site still opens.</p>`,
lab: ["Run <code>sudo cat /etc/caddy/Caddyfile</code> and match each block to one of your sites.", "Run <code>curl -I https://{{host}}.sslip.io</code> from your computer and read the status and headers.", "Run <code>journalctl -u caddy -n 50</code> and look for certificate messages."],
quiz: [
["Your site shows \"502 Bad Gateway\". What do you check?", ["Whether the app's own service is running", "The security list", "The DNS record", "Whether Caddy is running"], "Caddy itself produced the 502, so the network, DNS and Caddy work. The app behind it doesn't."],
["Why validate and reload, instead of restarting Caddy?", ["A bad config is refused and running sites stay up", "Reload renews certificates", "Restart deletes the Caddyfile", "Reload is needed for new IP addresses"], "All sites share the file, so a typo with restart takes them all down."],
["Caddy can't get a certificate for a new name. What are the two likeliest causes?", ["Wrong DNS or closed ports", "Low memory or a full disk", "An old kernel or old Node", "A missing API key or payment"], "The authority must find your server by name and reach it on port 80 or 443."]] }]},

{ id: "storage", title: "Storage and backups", lessons: [
{ id: "block", title: "Boot and block volumes", mins: 6, why: "Your VM's disk is separate from the VM, and that can save you.",
body: `<p>A <b>boot volume</b> is the disk with the operating system. A <b>block volume</b> is an extra data disk. Both live on the network rather than inside the server, so they can outlive a VM.</p>
<ul><li>A volume attaches only to a VM in the same availability domain.</li><li>You can enlarge a volume but never shrink it. After enlarging, the partition and filesystem must be grown too.</li><li>When you terminate a VM, the Console asks whether to delete the boot volume. Keep it if you're unsure, then remember that it still counts toward 200 GB.</li></ul>
<h3>Stop, reboot, terminate</h3>
<table><tr><th>Action</th><th>Disk</th><th>Ephemeral IP</th></tr><tr><td>Reboot</td><td>Kept</td><td>Kept</td></tr><tr><td>Stop</td><td>Kept</td><td>Kept</td></tr><tr><td>Terminate</td><td>Deleted if you choose so</td><td>Lost</td></tr></table>
<h3>Volume backups</h3>
<p>A backup is a point-in-time copy of the volume. You get <b>5 free</b>, boot and block together. They can be full or incremental. To restore, you create a <i>new</i> volume from the backup.</p>
<p>Oracle's built-in schedules can create more than five, so for a free account it's simpler to make one by hand before risky changes and delete the oldest.</p>
<h3>Performance</h3>
<p>Volumes default to the <b>Balanced</b> level, where speed grows with size. For small sites you'll never notice.</p>`,
server: `<p>One boot volume holds your system, apps and data together. A volume backup is the quickest way back after a bad upgrade: it captures everything, including settings you forgot about.</p>`,
lab: ["Open your instance's boot volume in the Console and note its size.", "Create one manual backup and name it with today's date.", "Check Block Storage for old volumes that aren't attached to anything."],
quiz: [
["How many volume backups are Always Free?", ["5, boot and block together", "5 for each volume", "One a day", "Unlimited up to 200 GB"], "It's a total across all your volumes, so delete old ones."],
["How do you restore a boot volume backup?", ["Create a new volume from it", "Overwrite the running disk", "Download it and copy the files", "Reboot in recovery mode"], "A backup always restores to a new volume, which you then use for a VM."],
["You terminated a VM but kept its boot volume. What about your 200 GB?", ["The volume still counts", "It's freed at once", "It's freed after 7 days", "Boot volumes never count"], "Only deleting the volume frees the space."]] },

{ id: "object", title: "Object Storage and a real backup plan", mins: 9, why: "A backup on the same disk isn't a backup.",
body: `<p><b>Object Storage</b> keeps whole files (objects) in <b>buckets</b>, reached by API rather than mounted like a disk. It's regional and stores redundant copies. A free-only account gets 20 GB in total and 50,000 requests a month.</p>
<table><tr><th>Tier</th><th>For</th><th>Catch</th></tr><tr><td>Standard</td><td>Frequent use</td><td>None</td></tr><tr><td>Infrequent Access</td><td>Rare use</td><td>Minimum storage period, retrieval fee when paid</td></tr><tr><td>Archive</td><td>Long-term keeping</td><td>Must be restored first, which takes about an hour</td></tr></table>
<h3>Useful features</h3>
<ul><li><b>Private by default.</b> Leave it that way.</li><li><b>Pre-authenticated request</b>: a link that gives limited access until a date. Anyone with the link can use it, and it's shown only once.</li><li><b>Versioning</b> keeps old copies when a file is overwritten.</li><li><b>Lifecycle rules</b> delete or archive old files automatically.</li></ul>
<h3>The 3-2-1 rule</h3>
<p>Keep <b>3</b> copies, on <b>2</b> kinds of storage, with <b>1</b> somewhere else. A nightly copy on the same VM protects you from your own mistakes, not from losing the VM.</p>
<h3>A free nightly backup</h3>
<p>Let the VM itself upload, with no stored password. This uses an <b>instance principal</b>, explained in the <a href="#/lesson/iam">identity lesson</a>:</p>
<pre>tar -czf /tmp/data.tgz -C /var/lib myapp
oci os object put --auth instance_principal \\
  -bn backups --name "myapp-$(date +%F).tgz" --file /tmp/data.tgz</pre>
<p>Run it from a systemd timer and add a lifecycle rule that deletes files after 30 days. If an app is writing during the copy, stop it briefly or use its own export.</p>
<div class="warn"><b>A backup counts only after you've restored it once.</b> Put it on your calendar.</div>`,
server: `<p>At least one of your apps keeps daily backups, but on the VM's own disk. If the VM is lost with its volume, so are they. Your devices hold synced copies, which helps. Sending the nightly file to Object Storage as well would close the gap, and it costs nothing.</p>`,
lab: ["Create a private bucket called <code>backups</code>.", "Upload one file by hand, then download it again.", "Add a lifecycle rule that deletes objects older than 30 days.", "List what your server stores: which folders under <code>/var/lib</code> and <code>/opt</code> hold data you can't recreate?"],
quiz: [
["Your app writes a nightly copy to another folder on the same disk. What does that protect against?", ["Accidental deletion or a bad app update", "Losing the VM and its volume", "A failure of the region", "A stolen account"], "It shares the disk's fate. You also need a copy somewhere else."],
["You need to share one private file for two days. What do you use?", ["A pre-authenticated request that expires", "A public bucket", "Your SSH key", "A new IAM administrator"], "It gives limited access with an end date, while the bucket stays private."],
["What do you need to do before reading an Archive object?", ["Restore it and wait", "Upgrade the account", "Attach it as a volume", "Make the bucket public"], "Archive is cheap because it's offline. Restoring takes about an hour."]] }]},

{ id: "security", title: "Identity and security", lessons: [
{ id: "iam", title: "IAM: who may do what", mins: 9, why: "The account is more powerful than the server. Protect it first.",
body: `<p>IAM starts from <b>nobody can do anything</b>. Access exists only where a policy grants it.</p>
<ul><li><b>User</b>: a person or a tool</li><li><b>Group</b>: users who share permissions</li><li><b>Policy</b>: sentences that grant access to groups, never to a single user</li><li><b>Dynamic group</b>: a group whose members are VMs or other resources</li><li><b>Identity domain</b>: the container for users, groups and sign-in settings</li></ul>
<h3>Reading a policy</h3>
<pre>Allow group Developers to use instance-family in compartment Test</pre>
<p>That's <b>who</b>, <b>verb</b>, <b>what</b>, <b>where</b>. The verbs grow:</p>
<table><tr><th>Verb</th><th>Allows</th></tr><tr><td>inspect</td><td>List it</td></tr><tr><td>read</td><td>Also see its contents and details</td></tr><tr><td>use</td><td>Also work with it, usually not create or delete</td></tr><tr><td>manage</td><td>Everything</td></tr></table>
<p>A policy on a compartment also covers the compartments inside it.</p>
<h3>Instance principals: no stored passwords</h3>
<p>To let a VM use OCI, don't put an API key on it. Put the VM in a dynamic group with a matching rule:</p>
<pre>ANY {instance.id = 'ocid1.instance.oc1...'}</pre>
<p>Then grant the group only what it needs:</p>
<pre>Allow dynamic-group backup-vm to manage objects in tenancy
  where target.bucket.name = 'backups'</pre>
<p>Anything running on that VM gets this power, so keep it narrow.</p>
<h3>Protect the account</h3>
<ol><li>Turn on multi-factor sign-in, and keep recovery codes offline.</li><li>Keep the recovery email current.</li><li>Delete API keys and auth tokens you don't use.</li><li>Don't use the administrator for automation.</li></ol>
<p class="src"><a href="${DOCS}Identity/Concepts/policies.htm">Oracle: How policies work</a></p>`,
server: `<p>Someone with your SSH key can harm one VM. Someone with your Oracle sign-in can delete the VM, its disk and its backups in a minute. Check multi-factor sign-in today.</p>`,
lab: ["Open your profile in the Console and confirm that multi-factor authentication is on.", "In the same place, look for API keys or auth tokens you don't recognise.", "Open Identity → Policies and read the administrators' policy as who, verb, what, where."],
quiz: [
["A new user is in no group. What can they do?", ["Nothing in OCI resources", "View everything, change nothing", "Manage the root compartment", "Create Always Free resources"], "Access is denied until a policy grants it to one of their groups."],
["Which verb lets someone work with existing resources but usually not create or delete them?", ["use", "manage", "inspect", "read"], "The order is inspect, read, use, manage, and each includes the one before."],
["What is the best way for a VM to upload backups to Object Storage?", ["A dynamic group with a narrow policy", "Your administrator API key on the VM", "A public bucket", "Your Console password in a script"], "An instance principal leaves no long-lived secret on the server to steal."]] },

{ id: "hardening", title: "Hardening, Vault and Bastion", mins: 7, why: "A public address is scanned by bots within minutes.",
body: `<h3>What matters most, in order</h3>
<ol><li><b>Multi-factor sign-in</b> on the Oracle account</li><li><b>Automatic security updates</b>: check <code>systemctl status unattended-upgrades</code>, and reboot when <code>/var/run/reboot-required</code> exists</li><li><b>Keys only</b> for SSH, no passwords</li><li><b>Few open ports</b>: 80 and 443 for everyone, 22 for as few as possible</li><li><b>Apps on 127.0.0.1</b> behind the proxy, each as its own user</li><li><b>Backups off the machine</b></li></ol>
<h3>Narrowing SSH</h3>
<p>Restricting port 22 to your home address is strong, but home addresses often change, and then you're locked out until you edit the rule in the Console. That's recoverable, so it's a fair trade. Leaving it open with keys only is acceptable. Leaving it open with passwords isn't.</p>
<h3>Free Oracle security tools</h3>
<ul><li><b>Bastion</b>: time-limited SSH access to machines without a public IP. You could close port 22 to the internet completely.</li><li><b>Vault</b>: stores encryption keys and up to 150 free secrets. A VM can fetch a secret when it needs it instead of keeping it in a file.</li><li><b>Certificates</b>: for Oracle's load balancers. Caddy already handles yours.</li><li><b>Audit</b>: records calls to the OCI API, so you can see who changed what.</li></ul>
<h3>Encryption</h3>
<p>Oracle encrypts volumes and objects at rest by default. That protects you from a stolen disk, not from someone signed in to your VM.</p>`,
server: `<p>Your apps already keep their secrets in server-side files outside the code, and at least one secrets file is readable only by root. That's sensible at this scale. Vault is worth learning, but it isn't urgent for you.</p>`,
lab: ["Run <code>sudo sshd -T | grep passwordauthentication</code>. You want <code>no</code>.", "Run <code>ls /var/run/reboot-required</code>. If it exists, plan a reboot.", "Run <code>sudo journalctl -u ssh --since today | grep -ci invalid</code> to count today's failed guesses. It's normal for this to be high."],
quiz: [
["What does the Bastion service let you do?", ["Reach a VM that has no public IP, for a limited time", "Block denial-of-service attacks", "Store SSH keys forever", "Scan VMs for viruses"], "It gives time-limited sessions, so port 22 needn't face the internet."],
["Your logs show hundreds of failed SSH sign-ins from strangers. SSH accepts keys only. What does it mean?", ["Normal background scanning", "Your VM was broken into", "Your key leaked", "Oracle is testing your server"], "Bots try every public address. Password guesses can't work when passwords are off."],
["Oracle encrypts your boot volume at rest. What does this not protect against?", ["Someone signed in to your running VM", "A stolen physical disk", "A disk thrown away by the data centre", "Someone reading raw storage hardware"], "A running system reads its disk decrypted, and so does anyone inside it."]] }]},

{ id: "data", title: "Databases", lessons: [
{ id: "databases", title: "Which free database, if any", mins: 7, why: "Files on disk are fine, until they aren't.",
body: `<table><tr><th>Option</th><th>Free amount</th><th>Suits</th></tr>
<tr><td>JSON files on the VM</td><td>Your disk</td><td>One user, small data</td></tr>
<tr><td>SQLite on the VM</td><td>Your disk</td><td>Real queries on one machine, almost no memory</td></tr>
<tr><td>Autonomous Database</td><td>2, each 1 CPU, 20 GB, 20 sessions</td><td>Oracle SQL, JSON documents, APEX apps</td></tr>
<tr><td>MySQL HeatWave</td><td>1 system, 50 GB plus 50 GB backup</td><td>Apps that expect MySQL</td></tr>
<tr><td>NoSQL</td><td>3 tables, 25 GB each, 133 million reads and writes a month</td><td>Simple lookups by key</td></tr></table>
<h3>What “autonomous” means</h3>
<p>Oracle patches, tunes and backs it up. You get a connection string and SQL. Oracle now calls it <i>Autonomous AI Database</i>. The free version can't be scaled, and it <b>stops after about a week without use</b>. Left stopped for months, it can be deleted.</p>
<h3>APEX</h3>
<p>Every Autonomous Database includes <b>APEX</b>, which builds forms, reports and small web apps in the browser. It's a quick way to get something working without a server of your own.</p>
<h3>When to leave files behind</h3>
<ul><li>Two processes write the same data</li><li>You search or filter more than you load</li><li>A half-finished write would hurt</li></ul>
<p>SQLite solves all three on one machine. Go to a managed database when several machines need the same data, or when you want Oracle to run it.</p>`,
server: `<p>Your apps save their own data on the VM with no database service. For one person that's a good choice: nothing else to run on 1 GB of memory. Learn Autonomous Database because it's free practice, not because your sites need it.</p>`,
lab: ["Create an Always Free Autonomous Database. Check that the <b>Always Free</b> switch is on.", "Open Database Actions → SQL, create a table, insert two rows, and query them.", "Open APEX from the same page and make an app from that table."],
quiz: [
["An unused Always Free Autonomous Database seems to be down after a few weeks. What's likely?", ["It stopped automatically for inactivity", "Your trial ended, so it was billed", "It ran out of OCPU-hours", "The region is offline"], "Start it again from the Console. If left stopped for months, it can be deleted."],
["One personal app, one VM with 1 GB of memory, and you need real queries. What fits best?", ["SQLite on the VM", "A MySQL server on the same VM", "Three NoSQL tables", "A second VCN"], "SQLite runs inside the app and uses almost no extra memory."],
["What is APEX?", ["A browser tool for building apps on an Oracle database", "A faster CPU shape", "A backup service", "A network monitor"], "It's included with every Autonomous Database."]] }]},

{ id: "operate", title: "Operating like a professional", lessons: [
{ id: "monitoring", title: "Monitoring, alarms and logs", mins: 7, why: "Find out before you need the site.",
body: `<p>Three services work as a chain: <b>Monitoring</b> collects numbers, an <b>alarm</b> watches one, and <b>Notifications</b> sends the message.</p>
<h3>Metrics</h3>
<p>An agent on the VM reports CPU, memory, disk and network. A query looks like this:</p>
<pre>CpuUtilization[5m].mean() > 80</pre>
<p>That reads: the 5-minute average is above 80%.</p>
<h3>Notifications</h3>
<p>You create a <b>topic</b> and <b>subscribe</b> an email address or an HTTPS address. Confirm the email you receive, or nothing will ever arrive. 1,000 emails a month are free.</p>
<h3>The trap: a VM that is off sends nothing</h3>
<p>A CPU alarm stays quiet when the machine is dead. Add an <b>absence</b> alarm, which fires when data stops arriving:</p>
<pre>CpuUtilization[5m].absent()</pre>
<h3>Outside checks</h3>
<p>Internal metrics can look perfect while the site is unreachable because of DNS or a firewall. You also want a check from outside, such as Oracle's synthetic monitors (10 runs an hour are free) or any uptime service.</p>
<h3>Logs</h3>
<p>For a single server, <code>journalctl</code> is enough. OCI <b>Logging</b> collects logs from many places, and <b>Audit</b> records changes to your account.</p>`,
server: `<p>The idle rule makes this personal. If the VM is stopped, an absence alarm tells you by email that day. The CPU and network graphs also show how close you are to counting as idle.</p>`,
lab: ["Open your instance's metrics and look at 7 days of CPU and network.", "Create a Notifications topic, subscribe your email and confirm it.", "Create an absence alarm on <code>CpuUtilization</code> that uses the topic."],
quiz: [
["Your VM is stopped. Why doesn't your \"CPU above 80%\" alarm fire?", ["A stopped VM sends no data to compare", "Alarms need Pay As You Go", "The topic was deleted", "CPU alarms check once a day"], "Use an absence alarm to catch silence."],
["You created a topic and subscription but receive no emails. What's the likeliest reason?", ["The subscription was never confirmed", "Port 25 is blocked on the VM", "The VM needs a mail program", "Caddy is filtering it"], "A subscription stays pending until you click the link in the first email."],
["All metrics look healthy, but nobody can open the site. What would have caught this?", ["A check from outside the server", "A memory alarm", "A bigger shape", "A volume backup"], "DNS, certificate and firewall problems are visible only from outside."]] },

{ id: "iac", title: "CLI, Cloud Shell and Terraform", mins: 7, why: "Turns “I clicked around for an hour” into a file you can run again.",
body: `<h3>Cloud Shell</h3>
<p>A terminal inside the Console, already signed in as you, with <code>oci</code>, Terraform and Git. Start there: nothing to install.</p>
<pre>oci iam region list --output table
oci compute instance list -c "$OCI_TENANCY" --output table
oci network vcn list -c "$OCI_TENANCY" --output table</pre>
<p>Most commands follow one pattern: <code>oci &lt;service&gt; &lt;thing&gt; &lt;action&gt;</code>.</p>
<h3>Terraform</h3>
<p>You describe the result, and Terraform works out the steps:</p>
<pre>resource "oci_core_vcn" "main" {
  compartment_id = var.compartment_id
  cidr_blocks    = ["10.0.0.0/16"]
  display_name   = "main"
}</pre>
<ul><li><code>terraform plan</code> shows what would change. Always read it.</li><li><code>terraform apply</code> makes the change.</li><li><code>terraform destroy</code> deletes everything it manages.</li></ul>
<p>Its <b>state file</b> records what it created and can contain secrets, so keep it out of public repositories.</p>
<h3>Resource Manager</h3>
<p>Oracle's hosted Terraform. It runs your files as a <b>stack</b> and keeps the state for you. It's free, with up to 100 stacks. It can also generate a stack from what already exists in a compartment, which is a good way to learn: you see your own network as code.</p>
<h3>Two layers of automation</h3>
<p>Terraform builds the outside (network, VM, disks). Cloud-init or a shell script sets up the inside (packages, services).</p>`,
server: `<p>Your inside layer is already scripted: a server-setup script and deploy scripts for each app. The outside, the VCN, security rules and VM, was made by clicking. That's the part Terraform would capture.</p>`,
lab: ["Open Cloud Shell and run the three commands above.", "In Resource Manager, create a stack from your existing compartment, then only <b>read</b> the generated files.", "Find the 80 and 443 rules in the generated code. Don't run apply on it."],
quiz: [
["What does `terraform plan` do?", ["Shows what would change, changing nothing", "Creates the resources", "Draws a network diagram", "Schedules a nightly run"], "Read it before every apply, above all the lines that say destroy."],
["Why keep Terraform's state file out of a public repository?", ["It can contain secrets and details of your setup", "It's too large for Git", "Git changes its format", "Oracle forbids it"], "Resource Manager can store the state for you."],
["What's the easiest place to try the OCI CLI?", ["Cloud Shell in the Console", "A new VM", "The Caddy admin port", "A Windows service"], "It's already signed in and has the tools installed."]] },

{ id: "ha", title: "Load balancers and high availability", mins: 6, why: "Know what more servers do and don't fix.",
body: `<p>A <b>load balancer</b> spreads requests over several servers and stops sending to one that fails its <b>health check</b>.</p>
<table><tr><th></th><th>Load balancer</th><th>Network load balancer</th></tr><tr><td>Works with</td><td>HTTP and HTTPS: hosts, paths, certificates</td><td>TCP and UDP: addresses and ports</td></tr><tr><td>Free</td><td>One, 10 Mbps</td><td>One</td></tr><tr><td>Use for</td><td>Websites</td><td>Raw speed, non-web protocols</td></tr></table>
<h3>Find the single points of failure</h3>
<p>Ask of each part: if this stops, does the site stop? With one VM the answer is yes for the VM, its disk, Caddy and the address. A load balancer in front of <i>one</i> server fixes none of that.</p>
<h3>The hard part is data</h3>
<p>Two web servers are easy. Two servers that agree on the <b>same data</b> are not. If each writes to its own disk, they drift apart. The data has to move to something shared, such as a database.</p>
<h3>Two numbers that decide what you need</h3>
<ul><li><b>RTO</b>: how long may it be down?</li><li><b>RPO</b>: how much recent data may you lose?</li></ul>
<p>For a personal tool, “down for an evening, lose up to a day” is fine. Then you don't need high availability. You need a good backup and a practised rebuild.</p>`,
server: `<p>One VM is the right design for you, because your apps work offline and sync later. That already gives better availability than a second server would. Practise a load balancer as a lab, then delete it.</p>`,
quiz: [
["You put a load balancer in front of your only VM. How does that change availability?", ["It doesn't; the VM is still a single point of failure", "It doubles it", "The site survives a VM crash", "The site survives a region failure"], "It needs at least two healthy servers to switch between."],
["What does an RPO of 24 hours mean?", ["You may lose up to a day of data", "You must recover within a day", "Backups last for one day", "The site restarts daily"], "RPO is about data loss. RTO is about downtime."],
["What makes two web servers harder than one?", ["They must share the same data", "They need two domain names", "Caddy runs only once per account", "Each needs its own VCN"], "Separate disks drift apart, so shared state has to move to a common store."]] },

{ id: "rebuild", title: "Rebuild it from nothing", mins: 8, why: "The final exam: if you can do this, you understand your infrastructure.",
body: `<p>Imagine the VM is gone, disk included. Could you be back online tonight? Everything you've learned comes together here.</p>
<ol class="steps">
<li><b>Create the VM</b> in the home region: Ubuntu, public subnet, public IP, your SSH key.</li>
<li><b>Open the network</b>: ingress rules for 80 and 443.</li>
<li><b>Open the host</b>: iptables rules above the REJECT line, then save them.</li>
<li><b>Install</b> Caddy and Node, and make a user for each app.</li>
<li><b>Copy the apps</b> from Git with your deploy scripts.</li>
<li><b>Restore the data</b> from a backup that wasn't on the VM.</li>
<li><b>Restore the secrets</b> from wherever you keep them safe.</li>
<li><b>Point the names</b> at the new address. With sslip.io, change the names in the Caddyfile, the scripts and the installed apps.</li>
<li><b>Check from outside</b>: certificate, sign-in, saving, and one reboot.</li></ol>
<h3>What must exist outside the VM</h3>
<ul><li>All code, in Git</li><li>All data, in a recent copy</li><li>All secrets, in a password manager</li><li>The SSH key, in two places</li><li>These steps, written down</li></ul>
<h3>Practise without risk</h3>
<p>You may have a second free Micro. Build the copy there while the real one keeps running. You'll find the forgotten step on a quiet day rather than a bad one.</p>`,
server: `<p>Your code and deploy scripts exist outside the VM already. The weak points are likely to be the data, the secrets, the single key file and the address inside every site name.</p>`,
lab: ["Create a second Micro VM called <code>rehearsal</code>, if your 200 GB has room.", "Rebuild one of your apps there using only what's outside the first VM.", "Write down every step that surprised you.", "Terminate the rehearsal VM <b>and its boot volume</b>. Check the name twice."],
quiz: [
["Which item is lost forever if it exists only on the VM?", ["The app's saved data", "Ubuntu", "The Caddy program", "Your VCN"], "Software can be reinstalled and the network is separate. Data has only the copies you made."],
["In a rebuild, the security list is right but port 443 fails at once with \"No route to host\". Which step was skipped?", ["Opening iptables on the VM", "Creating the VCN", "Restoring the data", "Copying the app"], "It's the second firewall again, the step people forget most."],
["What's the best way to test your recovery plan?", ["Build a copy on a second VM", "Terminate the real VM and try", "Read the steps once a year", "Check that backup files exist"], "You learn what's missing while the real server stays up."]] },

{ id: "next", title: "What to learn after this", mins: 5, why: "Where to go once your own server makes sense.",
body: `<h3>Prove it: OCI Foundations</h3>
<p>Oracle's entry certificate is <b>OCI Foundations Associate</b> (exam 1Z0-1085). It covers core services, security, and governance and cost, which is close to this course. Oracle University has free training for it. Check the current exam version and price there, because Oracle replaces the exam yearly.</p>
<p>After it comes <b>OCI Architect Associate</b>, which goes much deeper into networking and design.</p>
<h3>Services you'll meet that aren't in this course</h3>
<table><tr><th>Service</th><th>What it does</th><th>Always Free?</th></tr>
<tr><td>Functions</td><td>Runs code on demand, no server</td><td>Not on the Always Free list</td></tr>
<tr><td>Container Instances</td><td>Runs a container without a VM</td><td>Not on the list; use Docker on your Arm VM</td></tr>
<tr><td>Kubernetes Engine (OKE)</td><td>Runs many containers across machines</td><td>Not on the list</td></tr>
<tr><td>File Storage</td><td>A shared network folder</td><td>Not on the list</td></tr>
<tr><td>Web Application Firewall</td><td>Filters malicious web requests</td><td>Not on the list</td></tr></table>
<h3>If you know another cloud</h3>
<table><tr><th>OCI</th><th>AWS</th></tr><tr><td>Compute instance</td><td>EC2</td></tr><tr><td>VCN</td><td>VPC</td></tr><tr><td>Block Volume</td><td>EBS</td></tr><tr><td>Object Storage</td><td>S3</td></tr><tr><td>Compartment</td><td>No exact match; accounts come closest</td></tr><tr><td>Dynamic group</td><td>Instance role</td></tr><tr><td>Resource Manager</td><td>CloudFormation, but with Terraform</td></tr></table>
<h3>Skills that carry over everywhere</h3>
<p>Linux, networking, DNS and TLS are the same in every cloud. If time is short, put it there.</p>
<p class="src"><a href="https://mylearn.oracle.com/">Oracle MyLearn</a> · <a href="${DOCS}home.htm">OCI documentation</a></p>`,
quiz: [
["Which OCI service matches Amazon S3?", ["Object Storage", "Block Volume", "File Storage", "Vault"], "Both keep objects in buckets that you reach by API."],
["You want to run containers and pay nothing. What's the practical choice?", ["Docker on your free Arm VM", "Kubernetes Engine", "Container Instances", "Functions with Pay As You Go"], "Only the VM is on the Always Free list."]] }]}
];
const LESSONS = MODULES.flatMap(m => m.lessons.map(l => ({ ...l, module: m })));
if (typeof module !== "undefined") module.exports = { MODULES, LESSONS };
