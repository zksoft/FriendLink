// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FriendLink {
    mapping(address => address[]) private following;
    mapping(address => address[]) private followers;
    mapping(address => mapping(address => bool)) public isFollowing;
    mapping(address => string) public displayName;
    uint256 public totalConnections;

    event Followed(address indexed from, address indexed to);
    event Unfollowed(address indexed from, address indexed to);
    event NameSet(address indexed user, string name);

    function setName(string calldata name) external {
        displayName[msg.sender] = name;
        emit NameSet(msg.sender, name);
    }

    function follow(address target) external {
        require(target != msg.sender, "Cannot follow yourself");
        require(!isFollowing[msg.sender][target], "Already following");
        isFollowing[msg.sender][target] = true;
        following[msg.sender].push(target);
        followers[target].push(msg.sender);
        totalConnections++;
        emit Followed(msg.sender, target);
    }

    function unfollow(address target) external {
        require(isFollowing[msg.sender][target], "Not following");
        isFollowing[msg.sender][target] = false;
        totalConnections--;
        // Remove from arrays
        _removeAddr(following[msg.sender], target);
        _removeAddr(followers[target], msg.sender);
        emit Unfollowed(msg.sender, target);
    }

    function _removeAddr(address[] storage arr, address addr) internal {
        for (uint i = 0; i < arr.length; i++) {
            if (arr[i] == addr) {
                arr[i] = arr[arr.length - 1];
                arr.pop();
                break;
            }
        }
    }

    function getFollowing(address user) external view returns (address[] memory) { return following[user]; }
    function getFollowers(address user) external view returns (address[] memory) { return followers[user]; }
    function followingCount(address user) external view returns (uint256) { return following[user].length; }
    function followerCount(address user) external view returns (uint256) { return followers[user].length; }
    function areMutual(address a, address b) external view returns (bool) { return isFollowing[a][b] && isFollowing[b][a]; }
}