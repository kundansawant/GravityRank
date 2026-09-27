import socket
import ipaddress
from urllib.parse import urlparse
from fastapi import HTTPException

# Explicitly blocked cloud metadata IPs
BLOCKED_IPS = {
    "169.254.169.254",  # AWS/GCP/Azure link-local metadata
    "169.254.170.2",    # AWS ECS task metadata
    "fd00:ec2::254",    # AWS IPv6 metadata
}

BLOCKED_HOSTNAMES = {
    "localhost",
    "127.0.0.1",
    "0.0.0.0",
    "::1",
    "metadata.google.internal",
    "instance-data",
}

def validate_target_url(url: str) -> str:
    """
    Validate target URL against Server-Side Request Forgery (SSRF) and malicious schemes.
    Blocks private networks, localhost, loopbacks, link-local metadata endpoints, and non-HTTP schemes.
    """
    if not url or not isinstance(url, str):
        raise HTTPException(status_code=400, detail="A valid target URL is required.")
    
    url = url.strip()
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    try:
        parsed = urlparse(url)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid URL format.")

    scheme = parsed.scheme.lower()
    if scheme not in ("http", "https"):
        raise HTTPException(status_code=400, detail="Only HTTP and HTTPS protocols are supported.")

    hostname = parsed.hostname
    if not hostname:
        raise HTTPException(status_code=400, detail="Invalid URL: Missing hostname.")

    hostname_lower = hostname.lower()

    if hostname_lower in BLOCKED_HOSTNAMES or hostname_lower.endswith(".local") or hostname_lower.endswith(".internal"):
        raise HTTPException(status_code=400, detail="Scanning internal or local network targets is strictly prohibited.")

    # Check direct IP literals first
    try:
        direct_ip = ipaddress.ip_address(hostname.strip("[]"))
        if (
            str(direct_ip) in BLOCKED_IPS
            or direct_ip.is_private
            or direct_ip.is_loopback
            or direct_ip.is_link_local
            or direct_ip.is_reserved
            or direct_ip.is_multicast
        ):
            raise HTTPException(status_code=400, detail="Scanning private or internal network addresses is prohibited.")
    except ValueError:
        pass

    # Resolve hostname to IP to block DNS rebinding and internal network scanning
    try:
        addr_info = socket.getaddrinfo(hostname, None)
    except socket.gaierror:
        raise HTTPException(status_code=400, detail="Target domain could not be resolved.")

    for item in addr_info:
        ip_str = item[4][0]
        if ip_str in BLOCKED_IPS:
            raise HTTPException(status_code=400, detail="Access to cloud metadata services is prohibited.")
        
        try:
            ip_obj = ipaddress.ip_address(ip_str)
            if (
                ip_obj.is_private
                or ip_obj.is_loopback
                or ip_obj.is_link_local
                or ip_obj.is_reserved
                or ip_obj.is_multicast
            ):
                raise HTTPException(status_code=400, detail="Scanning private or internal network addresses is prohibited.")
        except ValueError:
            continue

    return url
