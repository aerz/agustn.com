{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = {nixpkgs, ...}: let
    systems = ["x86_64-linux" "aarch64-linux" "aarch64-darwin"];
    forEachSystem = nixpkgs.lib.genAttrs systems;
  in {
    devShells = forEachSystem (system: let
      pkgs = import nixpkgs {inherit system;};
      pnpm = pkgs.pnpm_11.override {nodejs-slim = pkgs.nodejs-slim_24;};
    in {
      default = pkgs.mkShellNoCC {
        packages = [
          pnpm
          pkgs.nodejs_24
          pkgs.typescript-language-server
          pkgs.astro-language-server
        ];
      };
    });

    formatter = forEachSystem (
      system: nixpkgs.legacyPackages.${system}.alejandra
    );
  };
}
